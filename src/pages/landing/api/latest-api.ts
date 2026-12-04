import type { SearchResult } from '@/entities/convocatoria'
import { apiRequest } from '@/shared/api'

/** The newest visible opportunities, from the public `GET /opportunities`. */
export const latestApi = {
  get: (pageSize: number, signal?: AbortSignal) =>
    apiRequest<SearchResult>(`/opportunities?page=1&pageSize=${pageSize}`, { signal }),
}
