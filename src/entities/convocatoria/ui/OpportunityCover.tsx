import type { ReactNode } from 'react'
import { CATEGORY_META, categoryOf } from '@/entities/categoria/@x/convocatoria'
import { OPPORTUNITY_TYPE_LABEL, type OpportunitySummary, type OpportunityType } from '../model/opportunity'

/** Brand colors of the cover of each type: its background and its two arches. */
const TYPE_COVER: Record<OpportunityType, { base: string; arches: readonly [string, string] }> = {
  scholarship: { base: 'bg-cat-educacion', arches: ['bg-cat-animales', 'bg-cat-alimentacion'] },
  research: { base: 'bg-cat-cultura', arches: ['bg-cat-animales', 'bg-cat-educacion'] },
  fellowship: { base: 'bg-admin-panel', arches: ['bg-cat-educacion', 'bg-cat-animales'] },
  internship: { base: 'bg-cat-ambiente', arches: ['bg-cat-educacion', 'bg-cat-animales'] },
  summer_school: { base: 'bg-cat-animales', arches: ['bg-cat-alimentacion', 'bg-cat-educacion'] },
  exchange: { base: 'bg-brand', arches: ['bg-cat-animales', 'bg-cat-cultura'] },
  event: { base: 'bg-cat-alimentacion', arches: ['bg-cat-animales', 'bg-cat-cultura'] },
  competition: { base: 'bg-cat-salud', arches: ['bg-cat-animales', 'bg-admin-panel'] },
  leadership: { base: 'bg-brand-deep', arches: ['bg-cat-animales', 'bg-cat-alimentacion'] },
  volunteering: { base: 'bg-cat-ambiente', arches: ['bg-cat-animales', 'bg-cat-educacion'] },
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
 * bring none), an illustration with the brand's arches in the color of its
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
          <span aria-hidden="true" className="absolute -right-10 -top-12 size-40 rounded-full border border-white/25" />
          <span aria-hidden="true" className={`absolute -bottom-4 right-[8%] h-[72%] w-[22%] max-w-28 rounded-t-full ${cover.arches[0]}`} />
          <span aria-hidden="true" className={`absolute -bottom-4 right-[32%] h-[48%] w-[18%] max-w-24 rounded-t-full ${cover.arches[1]}`} />
          <span className="absolute bottom-3 left-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-bold text-ink">
            {OPPORTUNITY_TYPE_LABEL[opportunity.type]}
          </span>
        </div>
      )}
      {children}
    </div>
  )
}
