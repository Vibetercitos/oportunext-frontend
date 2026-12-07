import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import {
  createIdentityBackend,
  type IdentityBackend,
  PASSWORD,
  responses,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, getSessionState } from '@/entities/session'
import { LoginPage } from './LoginPage'

let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers)
  endSession()
})

async function signIn(email: string, password = PASSWORD) {
  await page.getByLabelText('Correo').fill(email)
  await page.getByLabelText('Contraseña', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Ingresar' }).click()
}

describe('Login', () => {
  it.each([
    ['volunteer', '/opportunities'],
    ['manager', '/manager/opportunities'],
    ['admin', '/admin'],
  ] as const)('Login exitoso: un %s llega a la vista de inicio de su rol', async (role, home) => {
    backend.addUser({
      email: 'persona@correo.com',
      role,
      organization: role === 'manager' ? { id: 'o1', name: 'Techo Perú' } : null,
    })
    await renderRoute(<LoginPage />, { path: '/login' })

    await signIn('persona@correo.com')

    await expect.element(page.getByTestId('location')).toHaveTextContent(home)
    expect(getSessionState()).toMatchObject({ status: 'authenticated', user: { role } })
  })

  it('Credenciales inválidas o cuenta desactivada: mensaje genérico', async () => {
    backend.addUser({ email: 'ana@correo.com' })
    await renderRoute(<LoginPage />, { path: '/login' })

    await signIn('ana@correo.com', 'otra-contrasena')

    await expect.element(page.getByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.')
    expect(getSessionState().status).toBe('anonymous')
  })

  it('Demasiados intentos: indica cuándo reintentar', async () => {
    backend.failNext('POST', '/auth/login', () => responses.tooManyRequests(120))
    await renderRoute(<LoginPage />, { path: '/login' })

    await signIn('ana@correo.com')

    await expect
      .element(page.getByRole('alert'))
      .toHaveTextContent('Hubo demasiados intentos. Intenta de nuevo en 2 minutos.')
  })

  it('Servicio no disponible: lo indica y conserva lo escrito', async () => {
    backend.failNext('POST', '/auth/login', responses.networkError)
    await renderRoute(<LoginPage />, { path: '/login' })

    await signIn('ana@correo.com')

    await expect.element(page.getByRole('alert')).toHaveTextContent('El servicio no está disponible')
    await expect.element(page.getByLabelText('Correo')).toHaveValue('ana@correo.com')
    await expect.element(page.getByLabelText('Contraseña', { exact: true })).toHaveValue(PASSWORD)
  })

  it('vuelve a la ruta interna que se había pedido', async () => {
    backend.addUser({ email: 'ana@correo.com' })
    await renderRoute(<LoginPage />, { path: '/login', initialEntry: '/login?from=/profile' })

    await signIn('ana@correo.com')

    await expect.element(page.getByTestId('location')).toHaveTextContent('/profile')
  })

  it.each(['https://sitio-malicioso.example', '//sitio-malicioso.example', '/\\sitio-malicioso.example'])(
    'Destino externo: ignora %s y lleva al inicio del rol',
    async (target) => {
      backend.addUser({ email: 'ana@correo.com' })
      await renderRoute(<LoginPage />, {
        path: '/login',
        initialEntry: `/login?from=${encodeURIComponent(target)}`,
      })

      await signIn('ana@correo.com')

      await expect.element(page.getByTestId('location')).toHaveTextContent('/opportunities')
    },
  )

  it('muestra el aviso que dejó otra pantalla, por ejemplo tras registrarse', async () => {
    await renderRoute(<LoginPage />, {
      path: '/login',
      initialEntry: { pathname: '/login', state: { notice: 'Tu cuenta fue creada.' } },
    })

    await expect.element(page.getByRole('status')).toHaveTextContent('Tu cuenta fue creada.')
  })
})
