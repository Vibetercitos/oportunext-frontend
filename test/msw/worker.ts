import { setupWorker } from 'msw/browser'
import { http, HttpResponse } from 'msw'
import { mapTileHandlers } from './map-tiles'
import { API_URL } from '@/shared/config'

/**
 * MSW worker for the browser tests; each test adds the handlers it needs.
 * Map tiles are answered for every test, so a page with a map never fails.
 */
export const worker = setupWorker(
  ...mapTileHandlers,
  http.post(`${API_URL}/opportunities/:id/views`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${API_URL}/opportunities/:id/outbound-clicks`, () => new HttpResponse(null, { status: 204 })),
)
