import { apiRequest } from '@/shared/api'
import { metricsReportSchema } from '../model/metrics'

export const metricsApi = {
  async get(range: { from: string; to: string }, opportunityId: string | null, signal?: AbortSignal) {
    const params = new URLSearchParams(range)
    if (opportunityId) params.set('opportunityId', opportunityId)
    const raw = await apiRequest<unknown>(`/metrics/organization?${params}`, { signal })
    return metricsReportSchema.parse(raw)
  },
}
