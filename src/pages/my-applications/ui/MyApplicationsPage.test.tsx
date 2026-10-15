import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { API_URL } from '@/shared/config'
import type { Application } from '@/entities/application'
import { MyApplicationsPage } from './MyApplicationsPage'

const application: Application = {
  id: 'app-1', opportunityId: 'opp-1', status: 'submitted',
  createdAt: '2026-10-12T12:00:00Z', updatedAt: '2026-10-12T12:00:00Z',
  opportunity: { title: 'Taller de lectura', organizationName: 'Casa Joven', category: 'education' },
}

beforeEach(() => {
  configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
})

describe('Mis postulaciones', () => {
  it('muestra el resumen real y retira una postulación enviada', async () => {
    let status: Application['status'] = 'submitted'
    worker.use(
      http.get(`${API_URL}/applications/mine`, () => HttpResponse.json({ items: [{ ...application, status }], total: 1, page: 1, pageSize: 20, counts: { all: 1, active: status === 'submitted' ? 1 : 0, resolved: status === 'withdrawn' ? 1 : 0, accepted: 0 } })),
      http.patch(`${API_URL}/applications/app-1/withdraw`, () => {
        status = 'withdrawn'
        return HttpResponse.json({ id: 'app-1', opportunityId: 'opp-1', status, updatedAt: '2026-10-12T13:00:00Z' })
      }),
    )
    await renderRoute(<MyApplicationsPage />, { path: '/applications' })
    await expect.element(page.getByRole('heading', { name: 'Taller de lectura' })).toBeVisible()
    await expect.element(page.getByText(/Casa Joven/)).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Ver convocatoria' })).toHaveAttribute('href', '/opportunities/opp-1')
    await page.getByRole('button', { name: 'Retirar' }).click()
    await expect.element(page.getByText('Retirada')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Retirar' })).not.toBeInTheDocument()
  })

  it('permite retirar una postulación en revisión y oculta la acción después', async () => {
    let status: Application['status'] = 'in_review'
    worker.use(
      http.get(`${API_URL}/applications/mine`, () => HttpResponse.json({ items: [{ ...application, status }], total: 1, page: 1, pageSize: 20, counts: { all: 1, active: status === 'in_review' ? 1 : 0, resolved: status === 'withdrawn' ? 1 : 0, accepted: 0 } })),
      http.patch(`${API_URL}/applications/app-1/withdraw`, () => {
        status = 'withdrawn'
        return HttpResponse.json({ id: 'app-1', opportunityId: 'opp-1', status, updatedAt: '2026-10-12T13:00:00Z' })
      }),
    )
    await renderRoute(<MyApplicationsPage />, { path: '/applications' })
    await expect.element(page.getByText('En revisión').first()).toBeVisible()
    await page.getByRole('button', { name: 'Retirar' }).click()
    await expect.element(page.getByText('Retirada')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Retirar' })).not.toBeInTheDocument()
  })
})
