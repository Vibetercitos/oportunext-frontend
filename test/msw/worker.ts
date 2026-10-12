import { setupWorker } from 'msw/browser'
import { mapTileHandlers } from './map-tiles'

/**
 * MSW worker for the browser tests; each test adds the handlers it needs.
 * Map tiles are answered for every test, so a page with a map never fails.
 */
export const worker = setupWorker(...mapTileHandlers)
