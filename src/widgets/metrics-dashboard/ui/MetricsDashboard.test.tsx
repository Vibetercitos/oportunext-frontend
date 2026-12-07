import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { http, HttpResponse } from 'msw'
import { worker } from '@test/msw/worker'
import { configureApi } from '@/shared/api'
import { API_URL } from '@/shared/config'
import { defaultMetricsRange } from '../model/metrics'
import { MetricsDashboard } from './MetricsDashboard'

const range = defaultMetricsRange()
const measuredToday = new Date().toISOString()
const noRate = { numerator: 0, denominator: 0, rate: null }
const report = {
  ...range, calculatedAt: measuredToday,
  availableFrom: { views: measuredToday, outbound_clicks: measuredToday, application_attribution: measuredToday },
  native: {
    views: 4, uniqueVisitors: 3, applications: 5, accepted: 2, rejected: 1, withdrawn: 1,
    acceptance: { numerator: 2, denominator: 3, rate: 2 / 3 },
    withdrawal: { numerator: 1, denominator: 5, rate: 0.2 },
    demand: { causes: [{ name: 'education', count: 2 }], skills: [{ name: 'Matemática', count: 1 }] },
    matching: {
      impressions: 10, clicks: 3, attributedApplications: 1, attributedAcceptances: 1,
      clickThrough: { numerator: 3, denominator: 10, rate: 0.3 },
      applicationConversion: { numerator: 1, denominator: 3, rate: 1 / 3 },
      acceptanceConversion: { numerator: 1, denominator: 1, rate: 1 },
    },
  },
  external: { views: 2, uniqueVisitors: 1, outboundClicks: 1 },
}

describe('metrics dashboard', () => {
  it('shows native rates and historical coverage for a manager', async () => {
    configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
    worker.use(http.get(`${API_URL}/metrics/organization`, () => HttpResponse.json(report)))
    await render(<MetricsDashboard scope="manager" />)
    await expect.element(page.getByText('66.7 %')).toBeVisible()
    await expect.element(page.getByText('20 %')).toBeVisible()
    await expect.element(page.getByText(/Los días anteriores no se midieron/).first()).toBeVisible()
    await expect.element(page.getByRole('heading', { name: 'Oportunidades externas' })).toBeVisible()
  })

  it('shows unmeasured periods without a misleading zero', async () => {
    configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
    worker.use(http.get(`${API_URL}/metrics/admin`, () => HttpResponse.json({
      ...report, native: { ...report.native, views: 0, uniqueVisitors: 0, acceptance: noRate },
      availableFrom: { ...report.availableFrom, views: '2099-01-01T00:00:00Z' },
    })))
    await render(<MetricsDashboard scope="admin" />)
    await expect.element(page.getByText('Aún no se medía en este periodo.').first()).toBeVisible()
    await expect.element(page.getByText('Sin datos').first()).toBeVisible()
    await expect.element(page.getByText('Vistas del detalle')).not.toBeInTheDocument()
  })

  it('applies a Lima date range and switches the administrator to one organization', async () => {
    configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
    const requested: string[] = []
    worker.use(
      http.get(`${API_URL}/metrics/admin`, ({ request }) => { requested.push(request.url); return HttpResponse.json(report) }),
      http.get(`${API_URL}/metrics/admin/organizations/:id`, ({ request }) => { requested.push(request.url); return HttpResponse.json({ ...report, external: null }) }),
    )
    await render(<MetricsDashboard scope="admin" organizations={[{ id: 'org1', name: 'Techo Perú' }]} />)
    await expect.element(page.getByRole('heading', { name: 'Difusión' })).toBeVisible()
    await page.getByLabelText('Desde').fill(range.to)
    await page.getByRole('button', { name: 'Aplicar' }).click()
    await expect.poll(() => requested.some(url => url.includes(`from=${range.to}&to=${range.to}`))).toBe(true)
    await page.getByLabelText('Organización').selectOptions('org1')
    await expect.poll(() => requested.some(url => url.includes('/metrics/admin/organizations/org1'))).toBe(true)
    await expect.element(page.getByRole('heading', { name: 'Oportunidades externas' })).not.toBeInTheDocument()
  })
})
