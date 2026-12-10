import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { createSearchBackend, fakeOpportunity, type SearchBackend, WANCHAQ } from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { endSession, startSession } from '@/entities/session'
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
  endSession()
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
  it('permite denunciar una convocatoria y comunica que seguirá publicada', async () => {
    startSession({ accessToken: 'access-token', refreshToken: 'refresh-token', user: { id: 'vol-1', email: 'vol@correo.com', role: 'volunteer', organization: null } })
    let reportBody: unknown
    worker.use(http.post(`${API_URL}/opportunities/:id/reports`, async ({ request }) => {
      reportBody = await request.json()
      return HttpResponse.json({ id: 'report-1', status: 'pending' }, { status: 201 })
    }))
    await render(opportunity.id)
    await page.getByRole('button', { name: 'Denunciar' }).click()
    await page.getByLabelText('Motivo').selectOptions('charges_money')
    await page.getByRole('button', { name: 'Enviar denuncia' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Denuncia enviada')
    expect(reportBody).toMatchObject({ reason: 'charges_money' })
  })

  it('exige comentario para otro motivo y explica una denuncia repetida', async () => {
    startSession({ accessToken: 'access-token', refreshToken: 'refresh-token', user: { id: 'vol-1', email: 'vol@correo.com', role: 'volunteer', organization: null } })
    worker.use(http.post(`${API_URL}/opportunities/:id/reports`, () =>
      HttpResponse.json({ statusCode: 409, code: 'REPORT_ALREADY_EXISTS', message: 'already reported' }, { status: 409 }),
    ))
    await render(opportunity.id)
    await page.getByRole('button', { name: 'Denunciar' }).click()
    await page.getByLabelText('Motivo').selectOptions('other')
    await expect.element(page.getByRole('button', { name: 'Enviar denuncia' })).toBeDisabled()
    await page.getByLabelText('Comentario (obligatorio)').fill('Datos de contacto falsos')
    await page.getByRole('button', { name: 'Enviar denuncia' }).click()
    await expect.element(page.getByRole('alert')).toHaveTextContent('Ya denunciaste esta convocatoria')
  })
  it('Ver el detalle: datos, organización, ubicación y distancia desde el perfil', async () => {
    startSession({ accessToken: 'access-token', refreshToken: 'refresh-token', user: { id: 'vol-1', email: 'vol@correo.com', role: 'volunteer', organization: null } })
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

  it('envía una oportunidad externa al sitio oficial sin ofrecer postulación interna', async () => {
    const external = fakeOpportunity({ origin: 'external', type: 'scholarship', organization: null, institutionName: 'PRONABEC', officialUrl: 'https://www.gob.pe/beca', eligibility: 'Peruanos', point: null, place: null })
    backend.state.opportunities.push(external)
    startSession({ accessToken: 'access-token', refreshToken: 'refresh-token', user: { id: 'vol-1', email: 'vol@correo.com', role: 'volunteer', organization: null } })
    await render(external.id)
    await expect.element(page.getByText('PRONABEC · Beca')).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Postular en el sitio oficial' })).toHaveAttribute('href', external.officialUrl!)
    await expect.element(page.getByRole('button', { name: 'Postular ahora' })).not.toBeInTheDocument()
    await expect.element(page.getByText(/cupos/i)).not.toBeInTheDocument()
  })

  it('muestra el área de una beca y enlaza a más becas de esa área', async () => {
    const beca = fakeOpportunity({ title: 'Máster en Salud Pública', origin: 'external', type: 'scholarship', organization: null, institutionName: 'Fundación Carolina', officialUrl: 'https://www.fundacioncarolina.es/1', point: null, place: null, fields: ['medical_sciences', 'social_sciences'] })
    backend.state.opportunities.push(beca)

    await render(beca.id)

    await expect.element(page.getByRole('list', { name: 'Área académica' })).toHaveTextContent('Ciencias de la SaludCiencias Sociales')
    const more = page.getByRole('navigation', { name: 'Más de esta área' })
    await expect.element(more).toHaveTextContent('Más becas de esta área')
    await expect
      .element(more.getByRole('link', { name: 'Ciencias de la Salud →' }))
      .toHaveAttribute('href', `${ROUTES.search}?type=scholarship&field=medical_sciences`)
    expect(page.getByText('¿No corresponde?').elements()).toHaveLength(0)
  })

  it('sin área no muestra la fila ni el bloque de más becas', async () => {
    const beca = fakeOpportunity({ title: 'Convocatoria 2026', origin: 'external', type: 'scholarship', organization: null, institutionName: 'PRONABEC', officialUrl: 'https://www.gob.pe/beca', point: null, place: null, fields: [] })
    backend.state.opportunities.push(beca)

    await render(beca.id)

    await expect.element(page.getByRole('link', { name: 'Postular en el sitio oficial' })).toBeVisible()
    expect(page.getByRole('list', { name: 'Área académica' }).elements()).toHaveLength(0)
    expect(page.getByRole('navigation', { name: 'Más de esta área' }).elements()).toHaveLength(0)
  })

  it('Convocatoria que ya no está disponible: avisa y ofrece volver a buscar', async () => {
    await render('00000000-0000-4000-8000-999999999999')
    await expect.element(page.getByRole('status')).toHaveTextContent('Esta convocatoria ya no está disponible')
    await expect.element(page.getByRole('link', { name: 'Busca otras convocatorias' })).toHaveAttribute('href', ROUTES.search)
  })
})
