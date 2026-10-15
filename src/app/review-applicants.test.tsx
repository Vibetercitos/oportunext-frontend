import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { createOpportunityBackend, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { API_URL, ROUTES } from '@/shared/config'
import { GestorPostulantesPage, PostulantePerfilPage } from '@/pages/gestor-postulantes'
import { GestorConvocatoriasPage } from '@/pages/gestor-convocatorias'

let backend: OpportunityBackend
const profile = {
  userId: 'vol-1', firstName: 'Ana', lastName: 'Torres', birthDate: '1998-04-12',
  department: 'Lima', province: 'Lima', district: 'Miraflores',
  profilePhotoUrl: null, bannerPhotoUrl: null, galleryPhotoUrls: [],
  skills: [{ label: 'Tutoría', source: 'catalog' }], interests: ['Educación'],
  experience: 'Enseñanza', bio: 'Me gusta enseñar', availability: 'weekends', hasCv: true,
}

beforeEach(() => {
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
})

describe('Revisión de postulantes', () => {
  it('abre el perfil, pide el CV solo al elegirlo y actualiza el estado', async () => {
    const opportunity = backend.seed({ title: 'Taller de lectura', status: 'published' })
    let status = 'submitted'
    let cvRequests = 0
    const application = { id: 'app-1', opportunityId: opportunity.id, createdAt: '2026-10-15T12:00:00Z', updatedAt: '2026-10-15T12:00:00Z' }
    worker.use(
      http.get(`${API_URL}/opportunities/:id/applicants`, () => HttpResponse.json({ items: [{ application: { ...application, status }, profile }], total: 1, page: 1, pageSize: 20 })),
      http.get(`${API_URL}/applications/app-1/applicant`, () => HttpResponse.json({ application: { ...application, status }, profile })),
      http.get(`${API_URL}/applications/app-1/cv-url`, () => { cvRequests += 1; return HttpResponse.json({ url: 'https://example.com/cv.pdf', expiresAt: '2026-10-15T12:05:00Z' }) }),
      http.patch(`${API_URL}/applications/app-1/status`, async ({ request }) => {
        status = (await request.json() as { status: string }).status
        return HttpResponse.json({ ...application, status })
      }),
    )

    await renderRoute(<GestorConvocatoriasPage />, {
      path: ROUTES.myOpportunities,
      initialEntry: ROUTES.myOpportunities,
      routes: [
        { path: ROUTES.applicants, element: <GestorPostulantesPage /> },
        { path: ROUTES.applicantProfile, element: <PostulantePerfilPage /> },
      ],
    })
    await page.getByRole('article', { name: 'Taller de lectura' }).getByRole('link', { name: 'Revisar postulantes' }).click()
    await expect.element(page.getByRole('link', { name: 'Ana Torres' })).toBeVisible()
    expect(cvRequests).toBe(0)
    await page.getByRole('button', { name: 'Pasar a revisión' }).click()
    await expect.element(page.getByText('En revisión')).toBeVisible()
    await page.getByRole('link', { name: 'Ana Torres' }).click()
    await expect.element(page.getByRole('heading', { name: 'Ana Torres' })).toBeVisible()
    expect(cvRequests).toBe(0)
    await page.getByRole('button', { name: 'Ver CV' }).click()
    await expect.element(page.getByTitle('CV de Ana Torres')).toBeVisible()
    expect(cvRequests).toBe(1)
    await page.getByRole('button', { name: 'Aceptar' }).click()
    await expect.element(page.getByText('Aceptada')).toBeVisible()
  })

  it('no pide una URL cuando el voluntario no tiene CV', async () => {
    let cvRequests = 0
    worker.use(
      http.get(`${API_URL}/applications/app-2/applicant`, () => HttpResponse.json({ application: { id: 'app-2', opportunityId: 'opp-1', status: 'submitted', createdAt: '2026-10-15T12:00:00Z' }, profile: { ...profile, hasCv: false } })),
      http.get(`${API_URL}/applications/app-2/cv-url`, () => { cvRequests += 1; return HttpResponse.error() }),
    )
    await renderRoute(<PostulantePerfilPage />, { path: ROUTES.applicantProfile, initialEntry: '/manager/applicants/app-2' })
    await expect.element(page.getByText('Este voluntario no ha subido un CV.')).toBeVisible()
    expect(cvRequests).toBe(0)
  })
})
