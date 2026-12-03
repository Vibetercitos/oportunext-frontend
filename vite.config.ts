import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const DEFAULT_API_URL = 'http://localhost:3000'
const DEFAULT_MAP_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const CLOUDINARY_UPLOAD_ORIGIN = 'https://api.cloudinary.com'
const CLOUDINARY_DELIVERY_ORIGIN = 'https://res.cloudinary.com'

/** Origin of a tile URL template; a `{s}` subdomain becomes a CSP wildcard. */
function tileOrigin(template: string): string {
  const match = /^https?:\/\/[^/]+/.exec(template)
  if (!match) throw new Error(`Invalid VITE_MAP_TILE_URL: ${template}`)
  return match[0].replace('{s}', '*')
}

/**
 * Adds the Content-Security-Policy and Referrer-Policy <meta> tags to the
 * production build only. The dev server injects inline scripts for hot reload,
 * which this policy would block.
 *
 * Images may come from the map tiles (OpenStreetMap) and Cloudinary, and the
 * browser uploads opportunity images straight to Cloudinary (ADR-017).
 * `strict-origin-when-cross-origin` sends only the origin to other sites:
 * OpenStreetMap's tile policy requires it, and the email links keep their
 * token in the fragment, which is never sent.
 */
function securityMetaTags(apiUrl: string, mapTileUrl: string): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    `connect-src 'self' ${new URL(apiUrl).origin} ${CLOUDINARY_UPLOAD_ORIGIN}`,
    `img-src 'self' data: ${tileOrigin(mapTileUrl)} ${CLOUDINARY_DELIVERY_ORIGIN}`,
    // The manager previews an applicant's CV: a signed, expiring PDF link from Cloudinary.
    `frame-src ${CLOUDINARY_UPLOAD_ORIGIN}`,
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  return {
    name: 'oportunext-security-meta-tags',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
        injectTo: 'head-prepend',
      },
      {
        tag: 'meta',
        attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' },
        injectTo: 'head-prepend',
      },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [
      react(),
      // React Compiler (React 19): memoizes components at build time, so manual
      // useMemo/useCallback are not needed. Babel preset is the stable path.
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      securityMetaTags(
        env.VITE_API_URL || DEFAULT_API_URL,
        env.VITE_MAP_TILE_URL || DEFAULT_MAP_TILE_URL,
      ),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@test': fileURLToPath(new URL('./test', import.meta.url)),
      },
    },
  }
})
