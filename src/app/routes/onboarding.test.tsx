import { createMemoryRouter, RouterProvider } from 'react-router'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createAdminBackend } from '@test/msw/admin-backend'
import { createIdentityBackend, PASSWORD } from '@test/msw/identity-backend'
import { createOnboardingBackend } from '@test/msw/onboarding-backend'
import { createOpportunityBackend } from '@test/msw/opportunity-backend'
import { createProfileBackend } from '@test/msw/profile-backend'
import { createOrganizationProfileBackend } from '@test/msw/organization-profile-backend'
import { createSearchBackend } from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { endSession, getAccessToken, refreshSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { API_URL } from '@/shared/config'
import { routes } from './routes'

let identity: ReturnType<typeof createIdentityBackend>

beforeEach(() => {
  vi.stubEnv('VITE_ONBOARDING_ENABLED', 'true')
  endSession()
  identity = createIdentityBackend()
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  worker.use(...identity.handlers, ...createSearchBackend().handlers,
    ...createOpportunityBackend().handlers, ...createProfileBackend().handlers)
})
afterEach(() => { endSession(); vi.unstubAllEnvs() })

async function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await render(<RouterProvider router={router} />)
  return router
}

const button = (name: string) => page.getByRole('button', { name, exact: true })
const heading = (name: string) => page.getByRole('heading', { name })
const link = (name: string) => page.getByRole('link', { name, exact: true })

function gate() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => { resolve = done })
  return { promise, resolve }
}

describe('Primeros pasos', () => {
  it('orienta a la búsqueda real sin apropiarse del foco y registra la exploración al usarla', async () => {
    await page.viewport(1280, 900)
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    await open('/opportunities')
    await button('Empezar').click()
    const cue = page.getByRole('dialog', { name: 'Explora convocatorias' })
    await expect.element(cue).toBeVisible()
    await expect.element(page.getByRole('listitem').filter({ hasText: 'Explora convocatorias' })).toHaveAttribute('aria-current', 'step')
    await expect.element(heading('Tus primeros pasos')).toHaveFocus()
    expect(backend.actions).toEqual(['claim_welcome', 'start'])

    await page.getByRole('searchbox', { name: 'Buscar convocatorias', exact: true }).click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    await expect.element(cue).not.toBeInTheDocument()
    await expect.element(page.getByRole('dialog', { name: 'Completa tu perfil' })).not.toBeInTheDocument()
    await expect.element(page.getByRole('listitem').filter({ hasText: 'Completa tu perfil' })).toHaveAttribute('aria-current', 'step')
    expect(backend.actions).toEqual(['claim_welcome', 'start', 'explore'])
  })

  it('señala + Nueva y cerrar la indicación no omite ni completa el paso', async () => {
    await page.viewport(1280, 900)
    const backend = createOnboardingBackend('manager', { eligible: false })
    worker.use(...backend.handlers, ...createOpportunityBackend().handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'gestor@correo.com', role: 'manager', organization: { id: 'org-1', name: 'Empresa' } })))
    await open('/manager/opportunities')
    await button('Primeros pasos').click()
    await expect.element(page.getByRole('dialog', { name: 'Revisa el perfil de tu organización' })).not.toBeInTheDocument()
    await button('Omitir revisión').click()
    const cue = page.getByRole('dialog', { name: 'Prepara tu primera convocatoria' })
    await expect.element(page.getByRole('listitem').filter({ hasText: 'Prepara tu primera convocatoria' })).toHaveAttribute('aria-current', 'step')
    await expect.element(cue).not.toBeInTheDocument()
    await button('Muéstrame dónde').click()
    await expect.element(cue).toBeVisible()
    await button('Cerrar indicación').click()
    await expect.element(cue).not.toBeInTheDocument()
    expect(backend.actions).toEqual(['start', 'skip_organization_review'])
    await link('+ Nueva').click()
    await expect.element(link('Volver a primeros pasos')).toBeVisible()
    expect(backend.current().steps).toMatchObject({ first_opportunity: 'pending' })
  })

  it('al volver con Atrás conserva los pasos abiertos, sin reactivar la ayuda', async () => {
    await page.viewport(1280, 900)
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/opportunities')
    await button('Empezar').click()
    await expect.element(page.getByRole('dialog', { name: 'Explora convocatorias' })).toBeVisible()
    await button('Explorar convocatorias').click()
    await page.getByRole('listitem').filter({ hasText: 'Completa tu perfil' }).getByRole('link', { name: 'Ir a mi perfil' }).click()
    await expect.element(link('Volver a primeros pasos')).toBeVisible()
    await expect.element(page.getByText('Perfil incompleto', { exact: true })).toBeVisible()
    await expect.element(page.getByText('puedes ver qué datos faltan', { exact: false })).toBeVisible()
    await button('Editar perfil').click()
    await expect.element(heading('Editar mi perfil')).toBeVisible()
    await router.navigate(-1)
    await expect.element(heading('Tus primeros pasos')).toBeVisible()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    // A regular navigation to the home, without route state, also keeps the panel open.
    await router.navigate('/profile')
    await router.navigate('/opportunities')
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    await expect.element(page.getByText('Al terminar estos pasos, la guía dejará de aparecer.')).toBeVisible()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await button('Muéstrame dónde').click()
    await expect.element(page.getByRole('dialog', { name: 'Completa tu perfil' })).toBeVisible()
  })

  it('en móvil explica el paso en línea para no tapar los controles', async () => {
    await page.viewport(390, 844)
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    await open('/opportunities')
    await button('Primeros pasos').click()
    await expect.element(page.getByText('Busca por tema o habilidad. No necesitas postular para completar este paso.')).toBeVisible()
    await expect.element(page.getByRole('dialog', { name: 'Explora convocatorias' })).not.toBeInTheDocument()
    await page.getByRole('searchbox', { name: 'Buscar convocatorias', exact: true }).click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
  })

  it('abre la bienvenida una vez, permite omitir y retomar con el teclado', async () => {
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/opportunities')
    await expect.element(heading('Empieza en oXtunity')).toBeVisible()
    await button('Ahora no').click()
    await expect.element(button('Primeros pasos')).toHaveFocus()
    await router.navigate('/profile')
    await router.navigate('/opportunities')
    await button('Primeros pasos').click()
    await expect.element(heading('Tus primeros pasos')).toHaveFocus()
    expect(backend.actions.filter((value) => value === 'claim_welcome')).toHaveLength(1)
  })

  it('no consume la bienvenida al iniciar sesión desde un enlace directo', async () => {
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    identity.addUser({ email: 'ana@correo.com' })
    const router = await open('/profile')
    await expect.element(heading('Inicia sesión')).toBeVisible()
    await page.getByLabelText('Correo').fill('ana@correo.com')
    await page.getByLabelText('Contraseña').fill(PASSWORD)
    await button('Ingresar').click()
    await expect.element(button('Editar perfil')).toBeVisible()
    expect(backend.controls.reads).toBe(0)
    await router.navigate('/opportunities')
    await expect.element(heading('Empieza en oXtunity')).toBeVisible()
  })

  it('no consulta la guía para visitantes ni administradores', async () => {
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers, ...createAdminBackend().handlers)
    identity.addUser({ email: 'admin@correo.com', role: 'admin' })
    await open('/profile')
    await expect.element(heading('Inicia sesión')).toBeVisible()
    expect(backend.controls.reads).toBe(0)
    await page.getByLabelText('Correo').fill('admin@correo.com')
    await page.getByLabelText('Contraseña').fill(PASSWORD)
    await button('Ingresar').click()
    await expect.element(heading('Organizaciones')).toBeVisible()
    await expect.element(button('Primeros pasos')).not.toBeInTheDocument()
    expect(backend.controls.reads).toBe(0)
  })

  it('espera el nombre obligatorio y deja a las cuentas anteriores empezar manualmente', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com', firstName: null, lastName: null })))
    const router = await open('/profile')
    await expect.element(heading('¿Cómo te llamas?')).toBeVisible()
    expect(backend.controls.reads).toBe(0)
    await page.getByLabelText('Nombres').fill('Ana')
    await page.getByLabelText('Apellidos').fill('Torres')
    await button('Guardar y continuar').click()
    await router.navigate('/opportunities')
    await button('Primeros pasos').click()
    await expect.element(heading('Tus primeros pasos')).toBeVisible()
    expect(backend.actions).not.toContain('claim_welcome')
  })

  it('permite navegar si falla la guía y no confirma una acción hasta reintentar', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    backend.controls.failRead = true
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    await open('/opportunities')
    await expect.element(page.getByText('No se pudo cargar la guía.')).toBeVisible()
    await expect.element(page.getByRole('searchbox')).toBeEnabled()
    backend.controls.failRead = false
    await button('Reintentar').click()
    await button('Primeros pasos').click()
    await expect.element(heading('Tus primeros pasos')).toBeVisible()
    backend.controls.failWrite = true
    await button('Explorar convocatorias').click()
    await expect.element(page.getByText('No se pudo guardar el avance.')).toBeVisible()
    await expect.element(page.getByText('0 de 2 pasos resueltos')).toBeVisible()
    backend.controls.failWrite = false
    await button('Reintentar').click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
  })

  it('reconoce el perfil al regresar y termina sin postular', async () => {
    await page.viewport(1280, 900)
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/opportunities')
    await button('Empezar').click()
    await link('Ir a mi perfil').click()
    backend.controls.milestone = true
    await link('Volver a primeros pasos').click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    await expect.element(page.getByRole('dialog', { name: 'Explora convocatorias' })).not.toBeInTheDocument()
    await button('Explorar convocatorias').click()
    await expect.element(heading('¡Completaste tus primeros pasos!')).toBeVisible()
    await button('Continuar').click()
    await router.navigate('/profile')
    await router.navigate('/opportunities')
    await expect.element(page.getByText('No encontramos convocatorias con estos filtros')).toBeVisible()
    await expect.element(button('Primeros pasos')).not.toBeInTheDocument()
  })

  it('conserva el avance de un perfil completo al cerrar sesión y retomar', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    backend.controls.milestone = true
    worker.use(...backend.handlers)
    const user = identity.addUser({ email: 'ana@correo.com' })
    startSession(identity.sessionFor(user))
    const router = await open('/opportunities')
    await button('Primeros pasos').click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    await button('Ahora no').click()
    await expect.element(button('Primeros pasos')).toBeVisible()
    endSession()
    // Search is public: the visitor stays there, without the guide.
    await expect.element(page.getByRole('link', { name: 'Crear cuenta' })).toBeVisible()
    await expect.element(button('Primeros pasos')).not.toBeInTheDocument()
    startSession(identity.sessionFor(user))
    await router.navigate('/opportunities')
    await button('Primeros pasos').click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
  })

  it('reconoce un borrador previo y deja omitir la revisión en el recorrido de gestor', async () => {
    const backend = createOnboardingBackend('manager')
    backend.controls.milestone = true
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'gestor@correo.com', role: 'manager', organization: { id: 'org', name: 'Empresa' } })))
    await open('/manager/opportunities')
    await expect.element(heading('Empieza en oXtunity')).toBeVisible()
    await button('Empezar').click()
    await expect.element(button('Ver mis convocatorias')).toBeVisible()
    await button('Omitir revisión').click()
    await expect.element(heading('¡Completaste tus primeros pasos!')).toBeVisible()
    expect(backend.current().steps).toEqual({ first_opportunity: 'completed', organization_profile: 'omitted' })
  })

  it('permite revisar la organización y volver al guardar el primer borrador sin publicar', async () => {
    const backend = createOnboardingBackend('manager', { eligible: false })
    const opportunities = createOpportunityBackend()
    worker.use(...backend.handlers, ...opportunities.handlers, ...createOrganizationProfileBackend('org-1').handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'gestor@correo.com', role: 'manager', organization: { id: 'org-1', name: 'Empresa' } })))
    await open('/manager/opportunities')
    await button('Primeros pasos').click()
    await link('Revisar perfil').click()
    await link('Volver a primeros pasos').click()
    await button('Marcar como revisado').click()
    await link('Preparar convocatoria').click()
    await page.getByLabelText(/título/i).fill('Mi primera convocatoria')
    await button('Guardar borrador').click()
    await expect.element(heading('Edita tu convocatoria')).toBeVisible()
    backend.controls.milestone = true
    backend.controls.failRead = true
    await link('Volver a primeros pasos').click()
    await expect.element(page.getByText('No se pudo cargar la guía.')).toBeVisible()
    backend.controls.failRead = false
    await button('Reintentar').click()
    await expect.element(heading('¡Completaste tus primeros pasos!')).toBeVisible()
    expect(opportunities.all().map(({ status }) => status)).toEqual(['draft'])
  })

  it('mantiene separado el avance al cambiar de sesión en el mismo navegador', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false, scope: () => getAccessToken() ?? '' })
    worker.use(...backend.handlers)
    const first = identity.sessionFor(identity.addUser({ email: 'ana@correo.com' }))
    const second = identity.sessionFor(identity.addUser({ email: 'otra@correo.com' }))
    startSession(first)
    await open('/opportunities')
    await button('Primeros pasos').click()
    await button('Explorar convocatorias').click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    await button('Ahora no').click()
    endSession()
    startSession(second)
    await button('Primeros pasos').click()
    await expect.element(page.getByText('0 de 2 pasos resueltos')).toBeVisible()
  })

  it('no consume ni muestra una bienvenida de una consulta de la sesión anterior', async () => {
    const first = identity.sessionFor(identity.addUser({ email: 'ana@correo.com' }))
    const second = identity.sessionFor(identity.addUser({ email: 'otra@correo.com' }))
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    const started = gate()
    const release = gate()
    worker.use(http.get(`${API_URL}/onboarding/me`, async ({ request }) => {
      if (request.headers.get('Authorization') !== `Bearer ${first.accessToken}`) return
      started.resolve()
      await release.promise
      return HttpResponse.json({ ...backend.current(), welcomeEligible: true })
    }), ...backend.handlers)
    startSession(first)
    await open('/opportunities')
    await started.promise
    try {
      startSession(second)
      await expect.element(button('Primeros pasos')).toBeEnabled()
    } finally {
      release.resolve()
    }
    await button('Primeros pasos').click()
    await expect.element(heading('Tus primeros pasos')).toBeVisible()
    expect(backend.actions).toEqual(['start'])
  })

  it('desactivar el panel no consulta ni cambia el avance y conserva las rutas', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/opportunities')
    await button('Primeros pasos').click()
    await button('Explorar convocatorias').click()
    await expect.element(page.getByText('1 de 2 pasos resueltos')).toBeVisible()
    const reads = backend.controls.reads
    const actions = [...backend.actions]
    vi.stubEnv('VITE_ONBOARDING_ENABLED', 'false')
    await router.navigate('/profile', { state: { onboarding: 'profile' } })
    await expect.element(button('Editar perfil')).toBeVisible()
    await expect.element(link('Volver a primeros pasos')).not.toBeInTheDocument()
    await router.navigate('/opportunities')
    await expect.element(page.getByRole('searchbox')).toBeEnabled()
    await expect.element(button('Primeros pasos')).not.toBeInTheDocument()
    expect(backend.controls.reads).toBe(reads)
    expect(backend.actions).toEqual(actions)
    expect(backend.current().steps).toMatchObject({ explore_opportunities: 'completed' })
  })
})
