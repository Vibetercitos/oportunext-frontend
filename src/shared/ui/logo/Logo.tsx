export interface LogoProps {
  /** `light` on dark backgrounds. */
  tone?: 'dark' | 'light'
  /** Wordmark size: `md` in the header, `lg` in auth and admin screens. */
  size?: 'md' | 'lg'
}

/**
 * Brand symbol: the arch (signature of the design system) holding an "o" and
 * a saffron "×", read as "oX" and as "multiplica tus oportunidades".
 */
export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path d="M0 16a16 16 0 0 1 32 0v16H0z" fill="var(--color-brand)" />
      <circle cx="10.5" cy="20" r="4.5" fill="none" stroke="#fff" strokeWidth="3" />
      <path
        d="M18.5 15.5l7 9m0-9l-7 9"
        stroke="var(--color-cat-animales)"
        strokeWidth="3.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Wordmark "oXtunity": the X carries the accent, like in the symbol. */
export function BrandName({ tone = 'dark', size = 'lg' }: LogoProps) {
  return (
    <span
      className={`font-display font-extrabold tracking-tight ${size === 'lg' ? 'text-xl' : 'text-lg'} ${tone === 'light' ? 'text-white' : 'text-ink'}`}
    >
      o<span className={tone === 'light' ? 'text-cat-animales' : 'text-brand'}>X</span>tunity
    </span>
  )
}

export function Logo({ tone = 'dark', size = 'lg' }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark />
      <BrandName tone={tone} size={size} />
    </span>
  )
}

export const BRAND_NAME = 'oXtunity'
export const BRAND_TAGLINE = 'Multiplica lo que puedes lograr'
