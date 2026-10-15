import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { createSearchBackend, fakeOpportunity, type SearchBackend, WANCHAQ } from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { API_URL, ROUTES } from '@/shared/config'
import { ConvocatoriaDetallePage } from './ConvocatoriaDetallePage'

let backend: SearchBackend
const opportunity = fakeOpportunity({
  title: 'Mentoría escolar',
  skills: ['Trabajo con niños', 'Paciencia'],
  requirements: 'Ser mayor de edad.',
  coverImage: { url: 'https://res.cloudinary.com/test-cloud/image/upload/portada' },
  gallery: [{ url: 'https://res.cloudinary.com/test-cloud/image/upload/g0' }],
  timeSlots: ['weekends'],
})

beforeEach(() => {
  backend = createSearchBackend([opportunity])
  worker.use(
    ...backend.handlers,
    http.get(`${API_URL}/perfil`, () => HttpResponse.json({ isComplete: true })),
    http.get(`${API_URL}/opportunities/:id/applications/mine`, () => HttpResponse.json({ application: null })),
  )
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: () => {} })
})

const render = (id: string, state?: unknown) =>
  renderRoute(<ConvocatoriaDetallePage />, {
    path: ROUTES.opportunityDetail,
    initialEntry: { pathname: `/opportunities/${id}`, state },
  })

describe('Detalle de una convocatoria', () => {
  it('Ver el detalle: datos, organización, ubicación y distancia desde el perfil', async () => {
    backend.state.profilePoint = { lat: -13.516667, lng: -71.978333, place: 'Cusco, Cusco' }
    await render(opportunity.id)

    await expect.element(page.getByRole('heading', { level: 1, name: 'Mentoría escolar' })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Techo Perú' })).toHaveAttribute('href', '/organizations/org-1')
    await expect.element(page.getByText('Trabajo con niños')).toBeVisible()
    await expect.element(page.getByText('Ser mayor de edad.')).toBeVisible()
    await expect.element(page.getByText('1.4 km', { exact: true })).toBeVisible()
    await expect.element(page.getByRole('img', { name: 'Imagen principal' })).toBeVisible()
    await expect.element(page.getByRole('region', { name: 'Mapa de la convocatoria' })).toBeVisible()
    await expect
      .element(page.getByRole('link', { name: 'Abrir en mapas' }))
      .toHaveAttribute('href', expect.stringContaining(`mlat=${WANCHAQ.lat}`))
    await expect.element(page.getByRole('button', { name: 'Postular ahora' })).toBeEnabled()
    expect(backend.state.requests).toEqual([])
  })

  it('usa la ubicación del navegador que traía la búsqueda', async () => {
    await render(opportunity.id, { reference: { ...WANCHAQ, source: 'browser', place: null } })
    await expect.element(page.getByText('0 km', { exact: true })).toBeVisible()
  })

  it('Convocatoria que ya no está disponible: avisa y ofrece volver a buscar', async () => {
    await render('00000000-0000-4000-8000-999999999999')
    await expect.element(page.getByRole('status')).toHaveTextContent('Esta convocatoria ya no está disponible')
    await expect.element(page.getByRole('link', { name: 'Busca otras convocatorias' })).toHaveAttribute('href', ROUTES.search)
  })
})
