import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createOpportunityBackend, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { GestorConvocatoriaNuevaPage } from './GestorConvocatoriaNuevaPage'

let backend: OpportunityBackend

beforeEach(() => {
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: endSession })
  startSession({
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: { id: 'manager-1', email: 'gestor@techo.org', role: 'manager', organization: { id: 'org-1', name: 'Techo Perú' } },
  })
})

const bothRoutes = (initialEntry: string) => ({
  path: ROUTES.newOpportunity,
  initialEntry,
  routes: [{ path: ROUTES.editOpportunity, element: <GestorConvocatoriaNuevaPage /> }],
})

describe('Nueva convocatoria (página)', () => {
  it('al guardar el borrador pasa a su URL de edición y conserva lo escrito', async () => {
    const { router } = await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByLabelText('Título *').fill('Taller de lectura')
    await page.getByLabelText('Requisitos *').fill('Mayor de edad')

    await page.getByRole('button', { name: 'Guardar borrador' }).click()

    await expect.poll(() => backend.all().length).toBe(1)
    const [draft] = backend.all()
    await expect.poll(() => router.state.location.pathname).toBe(`/manager/opportunities/${draft.id}/edit`)
    await expect.element(page.getByRole('heading', { name: 'Edita tu convocatoria' })).toBeVisible()
    await expect.element(page.getByLabelText('Requisitos *')).toHaveValue('Mayor de edad')
  })

  it('publicar una convocatoria nueva incompleta deja los errores a la vista', async () => {
    const { router } = await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByLabelText('Título *').fill('Solo título')

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()

    await expect.element(page.getByRole('alert')).toHaveTextContent('Revisa los datos marcados.')
    await expect.element(page.getByLabelText('Descripción *')).toHaveAttribute('aria-invalid', 'true')
    expect(router.state.location.pathname).toMatch(/\/edit$/)
    expect(backend.all().map((o) => o.status)).toEqual(['draft'])
  })

  it('Seguir editando un borrador: muestra los datos guardados', async () => {
    const draft = backend.seed({
      title: 'Jornada de limpieza del río',
      category: 'environment',
      skills: ['Paciencia'],
      location: {
        districtCode: '080108',
        district: 'Wanchaq',
        province: 'Cusco',
        department: 'Cusco',
        address: 'Av. Tullumayo 123',
        lat: -13.5208,
        lng: -71.9734,
      },
    })
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(`/manager/opportunities/${draft.id}/edit`))

    await expect.element(page.getByLabelText('Título *')).toHaveValue('Jornada de limpieza del río')
    await expect.element(page.getByRole('button', { name: 'Ambiente' })).toHaveAttribute('aria-pressed', 'true')
    await expect.element(page.getByRole('button', { name: 'Paciencia' })).toHaveAttribute('aria-pressed', 'true')
    await expect.element(page.getByLabelText('Distrito *')).toHaveValue('080108')
    await expect.element(page.getByLabelText('Dirección *')).toHaveValue('Av. Tullumayo 123')
    await expect.element(page.getByRole('button', { name: 'Ubicación de la convocatoria' })).toBeVisible()
  })

  it('Convocatoria cerrada o dada de baja: avisa y no muestra el formulario', async () => {
    const removed = backend.seed({
      title: 'Colecta de útiles',
      status: 'removed',
      removal: { reason: 'Cobro al voluntario', origin: 'admin', removedAt: new Date().toISOString() },
    })
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(`/manager/opportunities/${removed.id}/edit`))

    await expect.element(page.getByRole('status')).toHaveTextContent('"Colecta de útiles" ya no se puede modificar porque fue dada de baja.')
    await expect.element(page.getByLabelText('Título *')).not.toBeInTheDocument()
  })

  it('una convocatoria de otra organización o inexistente no se puede abrir', async () => {
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes('/manager/opportunities/no-existe/edit'))
    await expect.element(page.getByRole('alert')).toHaveTextContent('No encontramos esta convocatoria')
  })
})
