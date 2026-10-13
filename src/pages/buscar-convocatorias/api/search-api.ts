import type { SearchResult } from '@/entities/convocatoria'
import { apiRequest } from '@/shared/api'

/** `GET /opportunities` of the backend (`convocatorias/busqueda`). */
export const searchApi = {
  search: (query: string, signal?: AbortSignal) =>
    apiRequest<SearchResult>(`/opportunities?${query}`, { signal }),
}
