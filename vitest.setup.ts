import { afterAll, afterEach, beforeAll } from 'vitest'
import { worker } from './test/msw/worker'
// Real styles, so visibility checks match what the user sees.
import './src/app/styles/index.css'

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
