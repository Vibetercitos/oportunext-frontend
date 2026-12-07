export interface LogoProps {
  /** `light` on dark backgrounds. */
  tone?: 'dark' | 'light'
  /** Wordmark size: `md` in the header, `lg` in auth and admin screens. */
  size?: 'md' | 'lg'
}

/**
 * Brand symbol: the arch (signature of the design system, an open door) holds
 * the "o" of the student, and the saffron "×" breaks out of it: "oX", and the
 * opportunity that takes you further ("multiplica lo que puedes lograr").
 */
export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path d="M0 13a13 13 0 0 1 26 0v19H0z" fill="var(--color-brand)" />
      <circle cx="11" cy="19.5" r="5.2" fill="none" stroke="#fff" strokeWidth="3.2" />
      <path
        d="M19.6 14.1l9.4 9.4m0-9.4l-9.4 9.4"
        stroke="var(--color-cat-animales)"
        strokeWidth="3.5"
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
