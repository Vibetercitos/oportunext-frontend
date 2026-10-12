/**
 * OportuNext · Preset de Tailwind con los design tokens.
 *
 * Uso (tailwind.config.ts del frontend):
 *   import onPreset from './docs/design-system/tailwind.preset'
 *   export default { presets: [onPreset], content: ['./index.html', './src/**\/*.{ts,tsx}'] }
 *
 * Mantener SIEMPRE sincronizado con tokens.css (misma paleta). Los componentes
 * usan estos alias (bg-brand, text-ink, bg-cat-educacion-soft, …), nunca hex sueltos.
 *
 * Requiere las fuentes Gabarito, Figtree y Spline Sans Mono (Google Fonts) cargadas
 * en index.html o vía @fontsource.
 */
import type { Config } from 'tailwindcss'

const preset = {
  theme: {
    extend: {
      colors: {
        brand:   { DEFAULT: '#0E8577', deep: '#0A6B60', soft: '#DCF0ED' },
        ink:     '#1A1A1F',
        muted:   '#55555E',
        faint:   '#8A8A90',
        line:    '#E6E6E2',
        paper:   '#F4F4F2',
        surface: '#FFFFFF',
        admin:   { panel: '#1C1C22', panel2: '#26262E' },

        // Categorías (causa). Cada una: DEFAULT (sólido) / soft (fondo pill) / text (sobre soft).
        'cat-educacion':    { DEFAULT: '#2F6FE0', soft: '#E3ECFC', text: '#234FB5' },
        'cat-ambiente':     { DEFAULT: '#5FAE3C', soft: '#E8F3D8', text: '#3E6B1A' },
        'cat-salud':        { DEFAULT: '#EF5A62', soft: '#FBE4E4', text: '#B5323B' },
        'cat-cultura':      { DEFAULT: '#8257E5', soft: '#EFE7FC', text: '#5B36B0' },
        'cat-animales':     { DEFAULT: '#F0A52A', soft: '#FBEFD6', text: '#8A5A0C' },
        'cat-alimentacion': { DEFAULT: '#D6457A', soft: '#FBE3EE', text: '#A72C63' },

        // Estados semánticos.
        success: { DEFAULT: '#0FA17C', soft: '#E6F3EC', text: '#0B7A52' },
        warning: { DEFAULT: '#E9A72F', soft: '#FBEFD6', text: '#8A5A0C' },
        danger:  { DEFAULT: '#E0344B', soft: '#FBE3E6', text: '#A81D30' },
        info:    { DEFAULT: '#2F6FE0', soft: '#E3ECFC', text: '#234FB5' },
        neutral: { DEFAULT: '#A8A8A2', soft: '#EFEFEB', text: '#55555E' },
      },
      fontFamily: {
        display: ['Gabarito', 'system-ui', 'sans-serif'],
        body:    ['Figtree', 'system-ui', 'sans-serif'],
        mono:    ['Spline Sans Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xs: '7px', sm: '11px', md: '14px', lg: '18px', xl: '22px',
        arch: '120px', // firma de marca (tope de imágenes)
      },
      boxShadow: {
        soft: '0 16px 36px -18px rgba(26,26,31,0.22)',
        card: '0 22px 44px -22px rgba(26,26,31,0.32)',
        pop:  '0 20px 48px -28px rgba(26,26,31,0.35)',
      },
      ringColor: { brand: '#DCF0ED' },
    },
  },
} satisfies Partial<Config>

export default preset
