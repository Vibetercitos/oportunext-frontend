import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const DEFAULT_API_URL = 'http://localhost:3000'
const DEFAULT_SITE_URL = 'https://oxtunity.com'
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
    "script-src 'self' 'wasm-unsafe-eval'",
    "worker-src 'self'",
    "style-src 'self'",
    // NER model weights and tokenizer files; no publication content is sent.
    `connect-src 'self' ${new URL(apiUrl).origin} ${CLOUDINARY_UPLOAD_ORIGIN} https://huggingface.co https://*.hf.co`,
    `img-src 'self' data: blob: ${tileOrigin(mapTileUrl)} ${CLOUDINARY_DELIVERY_ORIGIN}`,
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

/**
 * Absolute URL tags for link previews (LinkedIn, WhatsApp, X). Their crawlers
 * do not run JavaScript and need an absolute image URL, so they go into the
 * static index.html at build time from VITE_SITE_URL.
 */
function socialMetaTags(siteUrl: string): Plugin {
  const origin = new URL(siteUrl).origin
  const meta = (attrs: Record<string, string>) => ({ tag: 'meta', attrs, injectTo: 'head' as const })
  return {
    name: 'oxtunity-social-meta-tags',
    transformIndexHtml: () => [
      meta({ property: 'og:url', content: `${origin}/` }),
      meta({ property: 'og:image', content: `${origin}/og-image.png` }),
      meta({ property: 'og:image:width', content: '1200' }),
      meta({ property: 'og:image:height', content: '630' }),
      meta({ property: 'og:image:alt', content: 'oXtunity: Talento × Oportunidades. Multiplica tus posibilidades.' }),
      meta({ name: 'twitter:image', content: `${origin}/og-image.png` }),
      { tag: 'link', attrs: { rel: 'canonical', href: `${origin}/` }, injectTo: 'head' as const },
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
      // useMemo/useCallback are not needed. Babel preset is the stable path; it
      // needs Babel 7 (with Babel 8, compiler 1.0 skips components with default
      // props). `npm run check:compiler` fails if a component is not optimized.
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      securityMetaTags(
        env.VITE_API_URL || DEFAULT_API_URL,
        env.VITE_MAP_TILE_URL || DEFAULT_MAP_TILE_URL,
      ),
      socialMetaTags(env.VITE_SITE_URL || DEFAULT_SITE_URL),
    ],
    build: {
      // Fonts stay as files: the CSP (font-src 'self') blocks data: URLs.
      assetsInlineLimit: (file: string) => (/\.woff2?$/.test(file) ? false : undefined),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@test': fileURLToPath(new URL('./test', import.meta.url)),
      },
    },
  }
})
