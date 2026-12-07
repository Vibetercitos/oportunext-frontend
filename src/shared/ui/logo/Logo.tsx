export interface LogoProps {
  /** `light` on dark backgrounds. */
  tone?: 'dark' | 'light'
  /** Wordmark size: `md` in the header, `lg` in auth and admin screens. */
  size?: 'md' | 'lg'
}

/** Two thick rounded bars of the "x", on a 40 grid. */
export const MARK_X_PATH = 'M7 17L24 34M25 16L7 34'
/** The three sparks that burst from the "x": the opportunity that multiplies. */
export const MARK_SPARKS_PATH = 'M24.2 7l-.3-3.5M30.2 8.6l2-2.8M33.7 13.7l3.4-.9'

/**
 * Brand symbol: a chunky saffron "×" with three sparks. It is the "x" of the
 * name and the "multiplica" of the tagline. Without sparks under 20 px.
 */
export function BrandMark({ className = 'h-7 w-7', sparks = true }: { className?: string; sparks?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path d={MARK_X_PATH} stroke="var(--color-cat-animales)" strokeWidth="9.5" strokeLinecap="round" fill="none" />
      {sparks && (
        <path d={MARK_SPARKS_PATH} stroke="var(--color-cat-animales)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
    </svg>
  )
}

/** Wordmark "oxtunity": the "x" is the brand symbol. Read as "oXtunity". */
export function BrandName({ tone = 'dark', size = 'lg' }: LogoProps) {
  return (
    <span
      aria-label={BRAND_NAME}
      role="img"
      className={`inline-flex items-baseline font-display font-extrabold leading-none tracking-[-0.035em] ${size === 'lg' ? 'text-[28px]' : 'text-2xl'} ${tone === 'light' ? 'text-white' : 'text-brand-deep'}`}
    >
      <span aria-hidden="true">o</span>
      <BrandMark className="ml-[0.01em] mr-[0.07em] h-[0.8em] w-[0.8em] translate-y-[0.1em]" />
      <span aria-hidden="true">tunity</span>
    </span>
  )
}

export function Logo({ tone = 'dark', size = 'lg' }: LogoProps) {
  return <BrandName tone={tone} size={size} />
}

export const BRAND_NAME = 'oXtunity'
export const BRAND_TAGLINE = 'Multiplica tus posibilidades'
