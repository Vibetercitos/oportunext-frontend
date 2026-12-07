import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { createSearchBackend, fakeOpportunity } from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { API_URL, ROUTES } from '@/shared/config'
import { ConvocatoriaDetallePage } from '@/pages/convocatoria-detalle'
import { MyApplicationsPage } from '@/pages/my-applications'
import { endSession, startSession } from '@/entities/session'

beforeEach(() => {
  endSession()
  startSession({ accessToken: 'token', refreshToken: 'refresh-token', user: { id: 'vol-1', email: 'vol@correo.com', role: 'volunteer', organization: null } })
  configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
})

describe('Postulación desde una convocatoria real', () => {
  it('aparece como enviada en Mis postulaciones después de confirmar', async () => {
    const opportunity = fakeOpportunity({ title: 'Mentoría escolar', category: 'education' })
    const search = createSearchBackend([opportunity])
    let application: { id: string; opportunityId: string; status: string; createdAt: string; updatedAt: string } | null = null
    worker.use(
      ...search.handlers,
      http.get(`${API_URL}/perfil`, () => HttpResponse.json({ isComplete: true })),
      http.get(`${API_URL}/opportunities/:id/applications/mine`, () => HttpResponse.json({ application })),
      http.post(`${API_URL}/opportunities/:id/applications`, () => {
        application = { id: 'app-1', opportunityId: opportunity.id, status: 'submitted', createdAt: '2026-10-15T12:00:00Z', updatedAt: '2026-10-15T12:00:00Z' }
        return HttpResponse.json(application, { status: 201 })
      }),
      http.get(`${API_URL}/applications/mine`, () => HttpResponse.json({
        items: application ? [{ ...application, opportunity: { title: opportunity.title, organizationName: 'Techo Perú', category: 'education' } }] : [],
        total: application ? 1 : 0,
        page: 1,
        pageSize: 20,
        counts: { all: application ? 1 : 0, active: application ? 1 : 0, resolved: 0, accepted: 0 },
      })),
    )

    const { router } = await renderRoute(<ConvocatoriaDetallePage />, {
      path: ROUTES.opportunityDetail,
      initialEntry: `/opportunities/${opportunity.id}`,
      routes: [{ path: ROUTES.myApplications, element: <MyApplicationsPage /> }],
    })
    await page.getByRole('button', { name: 'Postular ahora' }).click()
    await page.getByRole('button', { name: 'Confirmar' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Ya postulaste')
    await router.navigate(ROUTES.myApplications)
    await expect.element(page.getByRole('heading', { name: 'Mentoría escolar' })).toBeVisible()
    await expect.element(page.getByText('Enviada').first()).toBeVisible()
  })
})
