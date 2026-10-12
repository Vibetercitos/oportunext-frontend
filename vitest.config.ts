import { playwright } from '@vitest/browser-playwright'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

/**
 * Component tests run in a real browser (Chromium, headless) with Vitest
 * Browser Mode; MSW simulates the API (ADR-013).
 */
export default defineConfig((env) =>
  mergeConfig(viteConfig(env), {
    // MSW's service worker is served only in tests, never in the build.
    publicDir: 'test/msw/public',
    test: {
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['./vitest.setup.ts'],
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: 'chromium' }],
      },
    },
  }),
)
