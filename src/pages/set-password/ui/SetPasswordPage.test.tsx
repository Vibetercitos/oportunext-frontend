import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import {
  createIdentityBackend,
  type IdentityBackend,
  PASSWORD,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { SetPasswordPage } from './SetPasswordPage'

let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers)
})

function managerLink() {
  const manager = backend.addUser({
    email: 'gestor@techo.org',
    role: 'manager',
    password: null,
    organization: { id: 'o1', name: 'Techo Perú' },
  })
  return backend.issueLink(manager, 'set_password')
}

const open = (token?: string) =>
  renderRoute(<SetPasswordPage />, {
    path: '/set-password',
    initialEntry: token ? `/set-password#token=${token}` : '/set-password',
  })

describe('Definir la primera contraseña', () => {
  it('Definir contraseña con enlace vigente: confirma y lleva al login', async () => {
    await open(managerLink())

    await page.getByLabelText('Nueva contraseña', { exact: true }).fill(PASSWORD)
    await page.getByLabelText('Repite la contraseña', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Guardar contraseña' }).click()

    await expect.element(page.getByTestId('notice')).toHaveTextContent('Tu contraseña fue definida')
    await expect.element(page.getByTestId('location')).toHaveTextContent('/login')
    expect(backend.passwordOf('gestor@techo.org')).toBe(PASSWORD)
  })

  it('Enlace vencido o ya usado: no muestra el formulario y ofrece pedir uno nuevo', async () => {
    const token = managerLink()
    backend.issueLink(backend.addUser({ email: 'x@correo.com' }), 'password_reset')
    await open(token)
    await page.getByLabelText('Nueva contraseña', { exact: true }).fill(PASSWORD)
    await page.getByLabelText('Repite la contraseña', { exact: true }).fill(PASSWORD)
    await page.getByRole('button', { name: 'Guardar contraseña' }).click()
    await expect.element(page.getByTestId('location')).toBeInTheDocument()

    // Opening the same link again.
    await open(token)

    await expect.element(page.getByRole('alert')).toHaveTextContent('Este enlace ya no es válido')
    await expect.element(page.getByRole('link', { name: 'recuperar contraseña' })).toBeVisible()
    await expect.element(page.getByLabelText('Nueva contraseña', { exact: true })).not.toBeInTheDocument()
  })

  it('sin token en el enlace lo trata como no válido', async () => {
    await open()

    await expect.element(page.getByRole('alert')).toHaveTextContent('Este enlace ya no es válido')
    expect(backend.requestsTo('/auth/verify-link')).toHaveLength(0)
  })

  it('Token fuera de la barra de direcciones: reemplaza la entrada del historial sin el token', async () => {
    const { router } = await open(managerLink())

    await expect.element(page.getByLabelText('Nueva contraseña', { exact: true })).toBeVisible()
    expect(router.state.location.hash).toBe('')
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('pide que las dos contraseñas coincidan', async () => {
    await open(managerLink())

    await page.getByLabelText('Nueva contraseña', { exact: true }).fill(PASSWORD)
    await page.getByLabelText('Repite la contraseña', { exact: true }).fill('otra-contrasena')
    await page.getByRole('button', { name: 'Guardar contraseña' }).click()

    await expect.element(page.getByText('Las contraseñas no coinciden.')).toBeVisible()
    expect(backend.requestsTo('/auth/set-password')).toHaveLength(0)
  })
})
