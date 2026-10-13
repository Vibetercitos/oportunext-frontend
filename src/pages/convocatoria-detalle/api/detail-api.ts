import type { OpportunityDetail, SearchReference } from '@/entities/convocatoria'
import { apiRequest } from '@/shared/api'

/**
 * `GET /opportunities/:id`: from the search's reference point if there is one,
 * otherwise from the profile district (never an error on the detail).
 */
export const detailApi = {
  get: (id: string, reference: SearchReference | null, signal?: AbortSignal) => {
    const params = new URLSearchParams(
      reference?.source === 'browser'
        ? { near: 'here', lat: String(reference.lat), lng: String(reference.lng) }
        : { near: 'profile' },
    )
    return apiRequest<OpportunityDetail>(`/opportunities/${id}?${params}`, { signal })
  },
}
