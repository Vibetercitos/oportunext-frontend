import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createIdentityBackend } from '@test/msw/identity-backend'
import { createOnboardingBackend } from '@test/msw/onboarding-backend'
import { createOpportunityBackend } from '@test/msw/opportunity-backend'
import { createProfileBackend } from '@test/msw/profile-backend'
import { createOrganizationProfileBackend } from '@test/msw/organization-profile-backend'
import { createSearchBackend } from '@test/msw/search-backend'
import { emptyApplicationHandlers } from '@test/msw/application-backend'
import { worker } from '@test/msw/worker'
import { endSession, getAccessToken, refreshSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { routes } from './routes'

let identity: ReturnType<typeof createIdentityBackend>

beforeEach(() => {
  vi.stubEnv('VITE_ONBOARDING_ENABLED', 'true')
  endSession()
  identity = createIdentityBackend()
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  worker.use(...identity.handlers, ...createSearchBackend().handlers,
    ...createOpportunityBackend().handlers, ...createProfileBackend().handlers,
    ...emptyApplicationHandlers())
})
afterEach(() => { endSession(); vi.unstubAllEnvs() })

async function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await render(<RouterProvider router={router} />)
  return router
}

const button = (name: string) => page.getByRole('button', { name, exact: true })
const guide = () => page.getByRole('region', { name: 'Guía de inicio' })

describe('Recorrido guiado', () => {
  it('acompaña al postulante entre búsqueda, perfil y postulaciones', async () => {
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/opportunities')

    await expect.element(guide()).toHaveTextContent('Descubre oXtunity paso a paso')
    await button('Empezar recorrido').click()
    await expect.element(guide()).toHaveTextContent('Paso 1 de 4')
    await expect.element(guide()).toHaveTextContent('Encuentra oportunidades')
    await expect.element(page.getByRole('search')).toHaveClass(/onboarding-highlight/)
    await expect.poll(() => getComputedStyle(document.querySelector<HTMLAnchorElement>('a[href="/applications"]')!).pointerEvents).toBe('none')
    document.querySelector<HTMLAnchorElement>('a[href="/applications"]')!.click()
    expect(router.state.location.pathname).toBe('/opportunities')
    await page.getByRole('searchbox', { name: 'Buscar convocatorias' }).click()
    await expect.poll(() => backend.current().steps).toMatchObject({ explore_opportunities: 'completed' })

    await button('Siguiente').click()
    await expect.element(guide()).toHaveTextContent('Ajusta los resultados')
    // The anchor wraps causes and views: it stays visible when the causes are hidden (only academic types).
    await expect.poll(() => document.querySelector('[data-onboarding-target="tour-filters"]')?.className).toMatch(/onboarding-highlight/)
    await expect.element(page.getByRole('group', { name: 'Causas de voluntariado' })).toBeVisible()
    await button('Siguiente').click()
    await expect.element(guide()).toHaveTextContent('Prepara tu perfil')
    expect(router.state.location.pathname).toBe('/profile')
    await expect.element(button('Editar perfil')).toBeVisible()
    await expect.element(button('Editar perfil')).toHaveClass(/onboarding-highlight/)
    await button('Siguiente').click()
    await expect.element(guide()).toHaveTextContent('Sigue tus postulaciones')
    expect(router.state.location.pathname).toBe('/applications')
    await expect.element(page.getByRole('heading', { name: 'Mis postulaciones' })).toHaveClass(/onboarding-highlight/)
    await expect.element(button('Ahora no')).not.toBeInTheDocument()
    await button('Terminar recorrido').click()
    await expect.element(guide()).not.toBeInTheDocument()
    await expect.poll(() => backend.current().tourFinished).toBe(true)
    expect(backend.current().steps).toMatchObject({ volunteer_profile: 'pending' })
  })

  it('guía al gestor desde la organización hasta el editor y sus convocatorias', async () => {
    const backend = createOnboardingBackend('manager', { eligible: false })
    worker.use(...backend.handlers, ...createOrganizationProfileBackend('org-1').handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'gestor@correo.com', role: 'manager', organization: { id: 'org-1', name: 'Empresa' } })))
    const router = await open('/manager/opportunities')

    await button('Primeros pasos').click()
    await expect.element(guide()).toHaveTextContent('Conoce tu organización')
    expect(router.state.location.pathname).toBe('/manager/organization')
    await expect.element(page.getByRole('heading', { name: 'Perfil de la organización' })).toBeVisible()
    await button('Marcar perfil como revisado').click()
    await expect.poll(() => backend.current().steps).toMatchObject({ organization_profile: 'completed' })
    await button('Siguiente').click()
    await expect.element(guide()).toHaveTextContent('Crea una convocatoria')
    await page.getByRole('link', { name: '+ Nueva' }).click()
    await expect.element(guide()).toHaveTextContent('Prepara el contenido')
    await expect.element(page.getByLabelText('Título *')).toBeVisible()
    await button('Siguiente').click()
    await expect.element(guide()).toHaveTextContent('Gestiona tus convocatorias')
    await expect.element(button('Ahora no')).not.toBeInTheDocument()
    await button('Terminar recorrido').click()
    await expect.poll(() => backend.current().tourFinished).toBe(true)
    expect(backend.current().steps).toMatchObject({ first_opportunity: 'pending' })
  })

  it('conserva el paso al salir y retomar la guía', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/opportunities')

    await button('Primeros pasos').click()
    await button('Siguiente').click()
    await expect.element(guide()).toHaveTextContent('Paso 2 de 4')
    await button('Ahora no').click()
    await expect.element(guide()).not.toBeInTheDocument()
    await router.navigate('/profile')
    await router.navigate('/opportunities')
    await button('Primeros pasos').click()
    await expect.element(guide()).toHaveTextContent('Paso 2 de 4')
    expect(backend.current().tourStep).toBe(1)
  })

  it('espera hasta el inicio del rol para ofrecer la bienvenida', async () => {
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    const router = await open('/profile')

    await expect.element(button('Editar perfil')).toBeVisible()
    expect(backend.controls.reads).toBe(0)
    await router.navigate('/opportunities')
    await expect.element(guide()).toHaveTextContent('Descubre oXtunity paso a paso')
    expect(backend.actions).toContain('claim_welcome')
  })

  it('permite desactivar la guía sin bloquear las pantallas', async () => {
    vi.stubEnv('VITE_ONBOARDING_ENABLED', 'false')
    const backend = createOnboardingBackend('volunteer')
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    await open('/opportunities')

    await expect.element(page.getByRole('searchbox', { name: 'Buscar convocatorias' })).toBeVisible()
    await expect.element(guide()).not.toBeInTheDocument()
    expect(backend.controls.reads).toBe(0)
  })

  it('señala el control también en una pantalla móvil', async () => {
    await page.viewport(390, 844)
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    await open('/opportunities')

    await button('Primeros pasos').click()
    await expect.element(guide()).toHaveTextContent('Paso 1 de 4')
    await expect.element(page.getByRole('search')).toHaveClass(/onboarding-highlight/)
  })

  it('si falla la carga permite reintentar sin bloquear la búsqueda', async () => {
    const backend = createOnboardingBackend('volunteer', { eligible: false })
    backend.controls.failRead = true
    worker.use(...backend.handlers)
    startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
    await open('/opportunities')

    await expect.element(guide()).toHaveTextContent('No pudimos cargar la guía.')
    await expect.element(page.getByRole('searchbox', { name: 'Buscar convocatorias' })).toBeEnabled()
    backend.controls.failRead = false
    await button('Reintentar').click()
    await expect.element(button('Primeros pasos')).toBeVisible()
  })
})
