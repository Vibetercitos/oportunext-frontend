import { apiRequest } from '@/shared/api'
import type { Recommendations } from '../model/recommendation'

/** `GET /recommendations` of the backend (`recomendaciones`). */
export const recommendationsApi = {
  get: (signal?: AbortSignal) => apiRequest<Recommendations>('/recommendations', { signal }),
}
