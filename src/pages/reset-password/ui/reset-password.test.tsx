import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import {
  createIdentityBackend,
  type IdentityBackend,
  responses,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { ResetPasswordPage } from './ResetPasswordPage'

const NEW_PASSWORD = 'Nueva-contrasena-1!'

let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers)
})

describe('Solicitar recuperación de contraseña', () => {
  const requestFor = async (email: string) => {
    await renderRoute(<ForgotPasswordPage />, { path: '/forgot-password' })
    await page.getByLabelText('Correo').fill(email)
    await page.getByRole('button', { name: 'Enviar enlace' }).click()
  }
  const confirmation = 'Si existe una cuenta con ese correo, te enviamos un enlace'

  it('Solicitar recuperación: mismo mensaje con una cuenta existente…', async () => {
    backend.addUser({ email: 'ana@correo.com' })

    await requestFor('ana@correo.com')

    await expect.element(page.getByRole('status')).toHaveTextContent(confirmation)
  })

  it('…y con un correo sin cuenta', async () => {
    await requestFor('nadie@correo.com')

    await expect.element(page.getByRole('status')).toHaveTextContent(confirmation)
  })

  it('Demasiados intentos al pedir la recuperación: indica cuándo reintentar y conserva el correo', async () => {
    backend.failNext('POST', '/auth/forgot-password', () => responses.tooManyRequests(600))

    await requestFor('ana@correo.com')

    await expect
      .element(page.getByRole('alert'))
      .toHaveTextContent('Hubo demasiados intentos. Intenta de nuevo en 10 minutos.')
    await expect.element(page.getByLabelText('Correo')).toHaveValue('ana@correo.com')
  })
})

describe('Definir una nueva contraseña desde la recuperación', () => {
  const open = (token: string) =>
    renderRoute(<ResetPasswordPage />, {
      path: '/reset-password',
      initialEntry: `/reset-password#token=${token}`,
    })

  it('Nueva contraseña con enlace vigente: confirma y lleva al login', async () => {
    const user = backend.addUser({ email: 'ana@correo.com' })
    await open(backend.issueLink(user, 'password_reset'))

    await page.getByLabelText('Nueva contraseña', { exact: true }).fill(NEW_PASSWORD)
    await page.getByLabelText('Repite la contraseña', { exact: true }).fill(NEW_PASSWORD)
    await page.getByRole('button', { name: 'Cambiar contraseña' }).click()

    await expect.element(page.getByTestId('notice')).toHaveTextContent('Tu contraseña fue cambiada')
    expect(backend.passwordOf('ana@correo.com')).toBe(NEW_PASSWORD)
  })

  it('permite ver la nueva contraseña y consultar sus requisitos', async () => {
    const user = backend.addUser({ email: 'ana@correo.com' })
    await open(backend.issueLink(user, 'password_reset'))

    const password = page.getByLabelText('Nueva contraseña', { exact: true })
    await password.fill(NEW_PASSWORD)
    await page.getByRole('button', { name: 'Mostrar nueva contraseña' }).click()
    await expect.element(password).toHaveAttribute('type', 'text')
    await page.getByLabelText('Requisitos de contraseña').click()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('entre 10 y 64 caracteres')
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('mayúscula, una minúscula, un número y un símbolo')
  })

  it('Enlace de recuperación vencido o ya usado: lo indica y ofrece pedir uno nuevo', async () => {
    await open('enlace-vencido')

    await expect.element(page.getByRole('alert')).toHaveTextContent('Este enlace ya no es válido')
    await expect.element(page.getByRole('link', { name: 'recuperar contraseña' })).toBeVisible()
  })

  it('un enlace de primera contraseña no sirve para la recuperación', async () => {
    const user = backend.addUser({ email: 'gestor@techo.org', password: null })
    await open(backend.issueLink(user, 'set_password'))

    await expect.element(page.getByRole('alert')).toHaveTextContent('Este enlace ya no es válido')
  })
})
