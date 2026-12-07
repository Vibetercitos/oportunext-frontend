import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  createIdentityBackend,
  type IdentityBackend,
  PASSWORD,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { emptyApplicationHandlers } from '@test/msw/application-backend'
import {
  endSession,
  getAccessToken,
  hasSession,
  refreshSession,
} from '@/entities/session'
import { apiRequest, configureApi, type SessionUser } from '@/shared/api'
import { routes } from './routes/routes'

/** End-to-end flows of tasks.md, group 5: the whole app against the MSW backend. */
let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers, ...emptyApplicationHandlers())
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  endSession()
})

async function openApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await render(<RouterProvider router={router} />)
  return router
}

describe('Flujos de autenticación', () => {
  it('5.1 registro → login → navegación según el rol → logout', async () => {
    const router = await openApp('/register')

    await page.getByLabelText('Nombres').fill('Ana')
    await page.getByLabelText('Apellidos').fill('Torres')
    await page.getByLabelText('Correo').fill('Ana@Correo.com')
    await page.getByLabelText('Contraseña', { exact: true }).fill(PASSWORD)
    await page.getByLabelText('Repite la contraseña', { exact: true }).fill(PASSWORD)
    await page.getByLabelText('Acepto el tratamiento de mis datos personales y los términos de uso.').click()
    await page.getByRole('button', { name: 'Crear mi cuenta' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Tu cuenta fue creada')
    expect(router.state.location.pathname).toBe('/login')

    await page.getByLabelText('Correo').fill('ana@correo.com')
    await page.getByLabelText('Contraseña', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Ingresar' }).click()

    await expect.element(page.getByRole('heading', { name: /Hola, Ana/ })).toBeVisible()
    await page.getByRole('link', { name: 'Mis postulaciones' }).click()
    await expect.element(page.getByRole('heading', { name: 'Mis postulaciones' })).toBeVisible()
    await expect
      .element(page.getByRole('link', { name: 'Panel de administración' }))
      .not.toBeInTheDocument()

    await page.getByLabelText('Menú de cuenta').click()
    await page.getByRole('button', { name: 'Cerrar sesión' }).click()

    await expect.element(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible()
    expect(hasSession()).toBe(false)
    await router.navigate('/applications')
    await expect.element(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible()
  })

  it('5.2 el access token expira → renovación con un nuevo refresh token → la petición original se completa', async () => {
    backend.addUser({ email: 'ana@correo.com' })
    await openApp('/login')
    await page.getByLabelText('Correo').fill('ana@correo.com')
    await page.getByLabelText('Contraseña', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Ingresar' }).click()
    await expect.element(page.getByRole('heading', { name: /Hola, Ana/ })).toBeVisible()
    const firstRefreshToken = backend.serverRefreshToken()

    backend.expireAccessTokens()
    const me = await apiRequest<SessionUser>('/auth/me')

    expect(me.email).toBe('ana@correo.com')
    expect(backend.requestsTo('/auth/me')).toHaveLength(2)
    expect(backend.requestsTo('/auth/refresh')).toHaveLength(1)
    expect(backend.serverRefreshToken()).not.toBe(firstRefreshToken)
    expect(backend.isRefreshTokenActive(backend.serverRefreshToken()!)).toBe(true)
    // The session is still open in the UI.
    await expect.element(page.getByLabelText('Menú de cuenta')).toBeVisible()
  })
})
