import type { ReactNode } from 'react'
import { MARK_SPARKS_PATH, MARK_X_PATH } from '../logo/Logo'

/*
 * Decorative pieces of the brand: die-cut stickers (a thick white outline and
 * a soft shadow), the hand-drawn underline and the sparkles. They never carry
 * information, so screen readers skip them.
 */

const STICKER_SHADOW = 'drop-shadow-[0_10px_14px_rgba(26,26,31,0.28)]'

/** The "×" of the brand as a die-cut sticker. */
export function XSticker({ className = 'size-32', color = 'var(--color-cat-animales)' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="-4 -4 48 48" className={`${STICKER_SHADOW} ${className}`} aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" stroke="#fff">
        <path d={MARK_X_PATH} strokeWidth="16" />
        <path d={MARK_SPARKS_PATH} strokeWidth="8" />
      </g>
      <g fill="none" strokeLinecap="round" stroke={color}>
        <path d={MARK_X_PATH} strokeWidth="9.5" />
        <path d={MARK_SPARKS_PATH} strokeWidth="2.6" />
      </g>
    </svg>
  )
}

/** Words as a die-cut sticker, tilted; `underline` adds the saffron stroke. */
export function WordSticker({
  children,
  className = '',
  tone = 'brand',
  underline = false,
}: {
  children: ReactNode
  className?: string
  tone?: 'brand' | 'ink' | 'saffron'
  underline?: boolean
}) {
  const color = { brand: 'text-brand-deep', ink: 'text-ink', saffron: 'text-cat-animales' }[tone]
  return (
    <span aria-hidden="true" className={`inline-block font-display font-extrabold leading-[0.95] tracking-tight ${STICKER_SHADOW} ${className}`}>
      <span className="relative block">
        <span className={`block [-webkit-text-stroke:0.32em_#fff] [paint-order:stroke_fill] ${color}`}>{children}</span>
        {underline && <Swoosh className="absolute -bottom-[0.45em] left-[8%] h-[0.5em] w-[84%]" outlined />}
      </span>
    </span>
  )
}

/** A globe as a round sticker: the opportunities in Peru and abroad. */
export function GlobeSticker({ className = 'size-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`${STICKER_SHADOW} ${className}`} aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="23" fill="#fff" />
      <circle cx="24" cy="24" r="18" fill="var(--color-brand-soft)" />
      <g fill="none" stroke="var(--color-brand-deep)" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="24" cy="24" r="18" />
        <ellipse cx="24" cy="24" rx="8" ry="18" />
        <path d="M6.5 18h35M6.5 30h35M24 6v36" />
      </g>
    </svg>
  )
}

/** The hand-drawn underline that stresses a word. */
export function Swoosh({ className = 'h-3 w-40', outlined = false }: { className?: string; outlined?: boolean }) {
  const d = 'M3 12C30 6 62 4 97 6.5'
  return (
    <svg viewBox="0 0 100 16" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      {outlined && <path d={d} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />}
      <path d={d} fill="none" stroke="var(--color-cat-animales)" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  )
}

/** Four-point sparkle. */
export function Sparkle({ className = 'size-6 text-cat-animales' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M12 0c.9 6.6 4.4 10.4 12 12-7.6 1.6-11.1 5.4-12 12-.9-6.6-4.4-10.4-12-12C7.6 10.4 11.1 6.6 12 0z" fill="currentColor" />
    </svg>
  )
}
