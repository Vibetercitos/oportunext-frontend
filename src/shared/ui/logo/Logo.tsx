export interface LogoProps {
  /** `light` on dark backgrounds. */
  tone?: 'dark' | 'light'
}

/** Brand mark: the arch (signature of the design system) with a saffron dot. */
export function Logo({ tone = 'dark' }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 24 28" className="h-7 w-6" aria-hidden="true">
        <path d="M0 12a12 12 0 0 1 24 0v16H0z" fill="var(--color-brand)" />
        <circle cx="12" cy="11" r="4" fill="var(--color-cat-animales)" />
      </svg>
      <span
        className={`font-display text-xl font-bold tracking-tight ${tone === 'light' ? 'text-white' : 'text-ink'}`}
      >
        OportuNext
      </span>
    </span>
  )
}
