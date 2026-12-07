import type { ReactNode } from 'react'
import { CATEGORY_META, categoryOf } from '@/entities/categoria/@x/convocatoria'
import { OPPORTUNITY_TYPE_LABEL, type OpportunitySummary, type OpportunityType } from '../model/opportunity'

/** Brand colors of the cover of each type: its background and its two big "×". */
const TYPE_COVER: Record<OpportunityType, { base: string; marks: readonly [string, string] }> = {
  scholarship: { base: 'bg-cat-educacion', marks: ['text-cat-animales', 'text-cat-alimentacion'] },
  research: { base: 'bg-cat-cultura', marks: ['text-cat-animales', 'text-cat-educacion'] },
  fellowship: { base: 'bg-admin-panel', marks: ['text-cat-educacion', 'text-cat-animales'] },
  internship: { base: 'bg-cat-ambiente', marks: ['text-cat-educacion', 'text-cat-animales'] },
  summer_school: { base: 'bg-cat-animales', marks: ['text-cat-alimentacion', 'text-cat-educacion'] },
  exchange: { base: 'bg-brand', marks: ['text-cat-animales', 'text-cat-cultura'] },
  event: { base: 'bg-cat-alimentacion', marks: ['text-cat-animales', 'text-cat-cultura'] },
  competition: { base: 'bg-cat-salud', marks: ['text-cat-animales', 'text-admin-panel'] },
  leadership: { base: 'bg-brand-deep', marks: ['text-cat-animales', 'text-cat-alimentacion'] },
  volunteering: { base: 'bg-cat-ambiente', marks: ['text-cat-animales', 'text-cat-educacion'] },
}

export interface OpportunityCoverProps {
  opportunity: Pick<OpportunitySummary, 'type' | 'category' | 'coverImage'>
  /** Size and shape of the cover (height, rounded corners…). */
  className?: string
  /** Alternative text of the image, if it is not decorative. */
  imageAlt?: string
  /** Overlays (badges, the marker number…). */
  children?: ReactNode
}

/**
 * Header of an opportunity: its main image or, without one (external sources
 * bring none), an illustration with two big brand "×" in the color of its
 * cause or, if it has none, of its type.
 */
export function OpportunityCover({ opportunity, className = '', imageAlt = '', children }: OpportunityCoverProps) {
  const cover = TYPE_COVER[opportunity.type] ?? TYPE_COVER.scholarship
  const base = opportunity.category ? CATEGORY_META[categoryOf(opportunity.category)].gradient : cover.base

  return (
    <div className={`relative overflow-hidden ${base} ${className}`}>
      {opportunity.coverImage ? (
        <img src={opportunity.coverImage.url} alt={imageAlt} className="absolute inset-0 size-full object-cover" />
      ) : (
        <div data-testid="opportunity-cover-illustration" className="absolute inset-0">
          <svg viewBox="0 0 40 40" aria-hidden="true" className={`absolute -right-6 -top-10 h-[150%] max-h-72 ${cover.marks[0]}`}>
            <path d="M7 17L24 34M25 16L7 34" stroke="currentColor" strokeWidth="9.5" strokeLinecap="round" fill="none" />
          </svg>
          <svg viewBox="0 0 40 40" aria-hidden="true" className={`absolute -bottom-8 right-[38%] h-[70%] max-h-36 rotate-12 ${cover.marks[1]}`}>
            <path d="M7 17L24 34M25 16L7 34" stroke="currentColor" strokeWidth="9.5" strokeLinecap="round" fill="none" />
          </svg>
          <span className="absolute bottom-3 left-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-bold text-ink">
            {OPPORTUNITY_TYPE_LABEL[opportunity.type]}
          </span>
        </div>
      )}
      {children}
    </div>
  )
}
