import { setupWorker } from 'msw/browser'

/** MSW worker for the browser tests; each test adds the handlers it needs. */
export const worker = setupWorker()
