import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createAdminBackend } from '@test/msw/admin-backend'
import {
  createIdentityBackend,
  type IdentityBackend,
  PASSWORD,
} from '@test/msw/identity-backend'
import { createOpportunityBackend } from '@test/msw/opportunity-backend'
import { createProfileBackend } from '@test/msw/profile-backend'
import { createSearchBackend, fakeOpportunity } from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { emptyApplicationHandlers } from '@test/msw/application-backend'
import {
  endSession,
  getAccessToken,
  refreshSession,
  restoreSession,
  startSession,
} from '@/entities/session'
import { configureApi } from '@/shared/api'
import { routes } from './routes'

let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers, ...createProfileBackend().handlers, ...createOpportunityBackend().handlers, ...emptyApplicationHandlers())
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  endSession()
})

async function openApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await render(<RouterProvider router={router} />)
  return router
}

function volunteer() {
  return backend.addUser({ email: 'ana@correo.com' })
}

async function signIn(email: string) {
  await page.getByLabelText('Correo').fill(email)
  await page.getByLabelText('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
}

describe('Rutas protegidas', () => {
  it('Cuenta sin nombre: pide completarlo y luego muestra la ruta pedida', async () => {
    const user = backend.addUser({ email: 'ana@correo.com', firstName: null, lastName: null })
    startSession(backend.sessionFor(user))
    await openApp('/profile')

    await expect.element(page.getByRole('heading', { name: '¿Cómo te llamas?' })).toBeVisible()
    await page.getByLabelText('Nombres').fill('Ana')
    await page.getByLabelText('Apellidos').fill('Torres')
    await page.getByRole('button', { name: 'Guardar y continuar' }).click()

    await expect.element(page.getByRole('heading', { name: '¿Cómo te llamas?' })).not.toBeInTheDocument()
    expect(backend.requestsTo('/auth/me').at(-1)?.body).toEqual({ firstName: 'Ana', lastName: 'Torres' })
  })

  it('Sesión sin la indicación del nombre (backend anterior): muestra la ruta como siempre', async () => {
    const user = backend.addUser({ email: 'ana@correo.com' })
    const session = backend.sessionFor(user)
    const { firstName: _f, lastName: _l, needsName: _n, ...legacyUser } = session.user
    startSession({ ...session, user: legacyUser })
    await openApp('/profile')

    await expect.element(page.getByRole('heading', { name: '¿Cómo te llamas?' })).not.toBeInTheDocument()
  })

  it('Ruta protegida sin sesión: va al login y, tras iniciar sesión, a la ruta pedida', async () => {
    volunteer()
    const router = await openApp('/profile')

    await expect.element(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible()
    expect(router.state.location.pathname + router.state.location.search).toBe(
      '/login?from=%2Fprofile',
    )

    await signIn('ana@correo.com')

    await expect.element(page.getByRole('button', { name: 'Editar perfil' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/profile')
  })

  it('Ruta de otro rol: un voluntario que abre el panel va a su inicio', async () => {
    startSession(backend.sessionFor(volunteer()))
    const router = await openApp('/admin')

    await expect.element(page.getByRole('heading', { name: /Hola, Ana/ })).toBeVisible()
    expect(router.state.location.pathname).toBe('/opportunities')
  })

  it('las rutas de métricas respetan el rol del usuario', async () => {
    startSession(backend.sessionFor(volunteer()))
    const router = await openApp('/admin/metrics')
    await expect.element(page.getByRole('heading', { name: /Hola, Ana/ })).toBeVisible()
    expect(router.state.location.pathname).toBe('/opportunities')

    const manager = backend.addUser({ email: 'gestor@techo.org', role: 'manager', organization: { id: 'o1', name: 'Techo Perú' } })
    startSession(backend.sessionFor(manager))
    await router.navigate('/admin/metrics')
    await expect.element(page.getByRole('heading', { name: 'Tus convocatorias' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/manager/opportunities')
  })

  it('Destino externo: lo ignora y lleva al inicio del rol', async () => {
    volunteer()
    const router = await openApp(`/login?from=${encodeURIComponent('//sitio-malicioso.example')}`)

    await signIn('ana@correo.com')

    await expect.element(page.getByRole('heading', { name: /Hola, Ana/ })).toBeVisible()
    expect(router.state.location.pathname).toBe('/opportunities')
  })

  it('el inicio "/" lleva a cada rol a su vista y una sesión no vuelve al login', async () => {
    const manager = backend.addUser({
      email: 'gestor@techo.org',
      role: 'manager',
      organization: { id: 'o1', name: 'Techo Perú' },
    })
    startSession(backend.sessionFor(manager))

    const router = await openApp('/')
    await expect.element(page.getByRole('heading', { name: 'Tus convocatorias' })).toBeVisible()

    await router.navigate('/login')
    await expect.element(page.getByRole('heading', { name: 'Tus convocatorias' })).toBeVisible()
  })

  it('las pantallas principales renderizan sobre las rutas protegidas', async () => {
    const opportunity = fakeOpportunity({ title: 'Mentoría escolar para niñas y niños' })
    worker.use(...createSearchBackend([opportunity]).handlers)
    startSession(backend.sessionFor(volunteer()))
    const router = await openApp(`/opportunities/${opportunity.id}`)
    await expect
      .element(page.getByRole('heading', { level: 1, name: 'Mentoría escolar para niñas y niños' }))
      .toBeVisible()

    await router.navigate('/applications')
    await expect.element(page.getByRole('heading', { name: 'Mis postulaciones' })).toBeVisible()

    const admin = backend.addUser({ email: 'admin@oportunext.test', role: 'admin' })
    startSession(backend.sessionFor(admin))
    worker.use(...createAdminBackend().handlers)
    await router.navigate('/admin')
    await expect.element(page.getByRole('heading', { name: 'Organizaciones' })).toBeVisible()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Techo Perú' })).toBeVisible()
  })
})

describe('Visitante sin sesión', () => {
  it('"/" muestra la landing con convocatorias abiertas', async () => {
    worker.use(...createSearchBackend([fakeOpportunity({ title: 'Huerto comunitario' })]).handlers)
    const router = await openApp('/')

    await expect.element(page.getByRole('heading', { level: 1, name: /Multiplica tus posibilidades/ })).toBeVisible()
    await expect.element(page.getByText('Huerto comunitario')).toBeVisible()
    await expect
      .element(page.getByRole('heading', { level: 2, name: /Que ningún estudiante pierda una oportunidad/ }))
      .toBeVisible()
    expect(router.state.location.pathname).toBe('/')
  })

  it('un enlace compartido abre el detalle y, tras crear la cuenta, vuelve a la convocatoria', async () => {
    const opportunity = fakeOpportunity({ title: 'Mentoría escolar para niñas y niños' })
    worker.use(...createSearchBackend([opportunity]).handlers)
    volunteer()
    const router = await openApp(`/opportunities/${opportunity.id}`)

    await expect
      .element(page.getByRole('heading', { level: 1, name: 'Mentoría escolar para niñas y niños' }))
      .toBeVisible()
    await expect.element(page.getByRole('button', { name: /Denunciar/ })).not.toBeInTheDocument()

    await page.getByRole('link', { name: 'Ya tengo cuenta' }).click()
    expect(router.state.location.search).toBe(`?from=${encodeURIComponent(`/opportunities/${opportunity.id}`)}`)
    await signIn('ana@correo.com')

    await expect.element(page.getByRole('button', { name: /Denunciar/ })).toBeVisible()
    expect(router.state.location.pathname).toBe(`/opportunities/${opportunity.id}`)
  })

  it('la política de privacidad y los términos son públicos y se enlazan entre sí', async () => {
    await openApp('/privacidad')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeVisible()
    await expect.element(page.getByText(/Ley N.º 29733/).first()).toBeVisible()
    await page.getByRole('link', { name: 'Términos', exact: true }).click()
    await expect.element(page.getByRole('heading', { level: 1, name: 'Términos y condiciones' })).toBeVisible()
  })

  it('la búsqueda es pública y ofrece crear cuenta', async () => {
    worker.use(...createSearchBackend([fakeOpportunity()]).handlers)
    await openApp('/opportunities')

    await expect.element(page.getByRole('heading', { level: 1, name: /oportunidad(es)? para ti/ })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Crear cuenta' })).toBeVisible()
  })
})

describe('Restaurar la sesión al recargar', () => {
  it('Recarga con sesión vigente: restaura la sesión y el rol sin mostrar el login', async () => {
    backend.sessionFor(volunteer())
    localStorage.setItem('oportunext.session', '1')

    const restoring = restoreSession()
    const router = await openApp('/applications')
    await restoring

    await expect.element(page.getByRole('heading', { name: 'Mis postulaciones' })).toBeVisible()
    await page.getByLabelText('Menú de cuenta').click()
    await expect.element(page.getByText('ana@correo.com')).toBeVisible()
    expect(router.state.location.pathname).toBe('/applications')
  })

  it('Recarga con sesión vencida: lleva al login', async () => {
    backend.sessionFor(volunteer())
    backend.revokeRefreshTokens()
    localStorage.setItem('oportunext.session', '1')

    const restoring = restoreSession()
    const router = await openApp('/applications')
    await restoring

    await expect.element(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/login')
  })
})
