import { http, HttpResponse } from 'msw'
import { API_URL } from '@/shared/config'

/** Empty application state for route and authentication tests. */
export function emptyApplicationHandlers() {
  return [
    http.get(`${API_URL}/applications/mine`, () => HttpResponse.json({
      items: [], total: 0, page: 1, pageSize: 20,
      counts: { all: 0, active: 0, resolved: 0, accepted: 0 },
    })),
    http.get(`${API_URL}/opportunities/:id/applications/mine`, () => HttpResponse.json({ application: null })),
  ]
}
