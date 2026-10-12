import { afterAll, afterEach, beforeAll } from 'vitest'
import { worker } from './test/msw/worker'

// Any request without a handler fails the test: no test talks to a real API.
beforeAll(async () => {
  await worker.start({ onUnhandledRequest: 'error', quiet: true })
})

afterEach(() => {
  worker.resetHandlers()
  localStorage.clear()
})

afterAll(() => {
  worker.stop()
})
