import { apiRequest } from '@/shared/api'
import { metricsReportSchema } from '../model/metrics'

export const metricsApi = {
  async get(scope: 'manager' | 'admin', range: { from: string; to: string }, organizationId: string | null, signal?: AbortSignal) {
    const path = scope === 'manager' ? '/metrics/organization' : organizationId
      ? `/metrics/admin/organizations/${encodeURIComponent(organizationId)}` : '/metrics/admin'
    const params = new URLSearchParams(range)
    const raw = await apiRequest<unknown>(`${path}?${params}`, { signal })
    return metricsReportSchema.parse(raw)
  },
}
