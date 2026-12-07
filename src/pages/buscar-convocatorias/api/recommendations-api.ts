import { apiRequest } from '@/shared/api'
import type { Recommendations } from '../model/recommendation'

/** `/recommendations` of the backend (`recomendaciones`). */
export const recommendationsApi = {
  get: (signal?: AbortSignal) => apiRequest<Recommendations>('/recommendations', { signal }),
  /** The volunteer opened this recommendation (implicit feedback, ADR-018). */
  click: (id: string, signal?: AbortSignal) => apiRequest(`/recommendations/${id}/click`, { method: 'POST', signal }),
}
