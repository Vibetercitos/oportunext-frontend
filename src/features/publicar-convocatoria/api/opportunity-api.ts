import type { Opportunity, OpportunityInput, OpportunityStatus } from '@/entities/convocatoria'
import { apiRequest, type Page } from '@/shared/api'

/** `convocatorias/publicacion` endpoints a manager uses on their own opportunities. */
export const opportunityApi = {
  create: (input: OpportunityInput) =>
    apiRequest<Opportunity>('/opportunities', { method: 'POST', body: input }),
  update: (id: string, input: OpportunityInput) =>
    apiRequest<Opportunity>(`/opportunities/${id}`, { method: 'PATCH', body: input }),
  publish: (id: string) =>
    apiRequest<Opportunity>(`/opportunities/${id}/publish`, { method: 'POST' }),
  getOwn: (id: string, signal?: AbortSignal) =>
    apiRequest<Opportunity>(`/opportunities/mine/${id}`, { signal }),
  listMine: (query: { status?: OpportunityStatus; page?: number; pageSize?: number } = {}, signal?: AbortSignal) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) params.set(key, String(value))
    }
    const search = params.size ? `?${params}` : ''
    return apiRequest<Page<Opportunity>>(`/opportunities/mine${search}`, { signal })
  },
}
