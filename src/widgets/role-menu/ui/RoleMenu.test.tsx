import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import {
  createIdentityBackend,
  type IdentityBackend,
  responses,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, getRefreshToken, getSessionState, startSession } from '@/entities/session'
import type { Role } from '@/shared/api'
import { RoleMenu } from './RoleMenu'

let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers)
  endSession()
})

async function renderMenuFor(role: Role) {
  const user = backend.addUser({
    email: `${role}@oportunext.pe`,
    role,
    organization: role === 'manager' ? { id: 'o1', name: 'Techo Perú' } : null,
  })
  const session = backend.sessionFor(user)
  startSession(session)
  await renderRoute(<RoleMenu />, { path: '/home' })
  return session
}

const link = (name: string) => page.getByRole('link', { name })

describe('Navegación según el rol', () => {
  it('Menú de voluntario', async () => {
    await renderMenuFor('volunteer')

    await expect.element(link('Buscar convocatorias')).toBeVisible()
    await expect.element(link('Mis postulaciones')).toBeVisible()
    await expect.element(link('Mi perfil')).toBeVisible()
    await expect.element(link('Panel de administración')).not.toBeInTheDocument()
    await expect.element(link('Mis convocatorias')).not.toBeInTheDocument()
  })

  it('Menú de gestor', async () => {
    await renderMenuFor('manager')

    await expect.element(link('Mis convocatorias')).toBeVisible()
    await expect.element(link('Nueva convocatoria')).toBeVisible()
    await page.getByLabelText('Menú de cuenta').click()
    await expect.element(page.getByText('Gestor · Techo Perú')).toBeVisible()
    await expect.element(link('Panel de administración')).not.toBeInTheDocument()
    await expect.element(link('Mis postulaciones')).not.toBeInTheDocument()
    await expect.element(link('Mi perfil')).not.toBeInTheDocument()
  })

  it('Menú de administrador', async () => {
    await renderMenuFor('admin')

    await expect.element(link('Panel de administración')).toBeVisible()
    await expect.element(link('Buscar convocatorias')).not.toBeInTheDocument()
    await expect.element(link('Mis postulaciones')).not.toBeInTheDocument()
  })
})

describe('Logout', () => {
  it('Logout exitoso: pide invalidar la sesión, borra los tokens y lleva al login', async () => {
    const session = await renderMenuFor('volunteer')

    await page.getByLabelText('Menú de cuenta').click()
    await page.getByRole('button', { name: 'Cerrar sesión' }).click()

    await expect.element(page.getByTestId('location')).toHaveTextContent('/login')
    expect(getRefreshToken()).toBeNull()
    expect(getSessionState().status).toBe('anonymous')
    await expect
      .poll(() => backend.requestsTo('/auth/logout').map((r) => r.body))
      .toEqual([{ refreshToken: session.refreshToken }])
    expect(backend.isRefreshTokenActive(session.refreshToken)).toBe(false)
  })

  it('Logout sin respuesta del backend: igual borra los tokens y lleva al login', async () => {
    await renderMenuFor('volunteer')
    backend.failNext('POST', '/auth/logout', responses.networkError)

    await page.getByLabelText('Menú de cuenta').click()
    await page.getByRole('button', { name: 'Cerrar sesión' }).click()

    await expect.element(page.getByTestId('location')).toHaveTextContent('/login')
    expect(getRefreshToken()).toBeNull()
    expect(getSessionState().status).toBe('anonymous')
  })
})
