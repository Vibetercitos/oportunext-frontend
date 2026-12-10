import type { MouseEvent, ReactNode } from 'react'
import { fieldsOf } from '../model/field'
import { FieldBadges } from './FieldBadges'
import { generatePath, Link } from 'react-router'
import { CATEGORY_META, categoryOf } from '@/entities/categoria/@x/convocatoria'
import { ROUTES } from '@/shared/config'
import {
  distanceOrPlace,
  MODALITY_LABEL,
  OPPORTUNITY_TYPE_LABEL,
  type OpportunitySummary,
  type SearchReference,
  TIME_SLOT_LABEL,
} from '../model/opportunity'
import { OpportunityCover } from './OpportunityCover'

export interface OpportunityCardProps {
  opportunity: OpportunitySummary
  variant?: 'featured' | 'compact'
  /** Number of its marker on the map. */
  number?: number
  /** Passed to the detail so it can show the same distance. */
  reference?: SearchReference | null
  /** Shown over the image's bottom right corner, clear of its arch (e.g. a recommendation's affinity). */
  badge?: ReactNode
  /** Extra content inside the card, below the distance; the card then fills its cell's height. */
  children?: ReactNode
  /** Called when its link to the detail is followed (e.g. to report a recommendation's click). */
  onOpen?: (event: MouseEvent<HTMLAnchorElement>) => void
}

/** Card of the "Descubrir" mock over an opportunity from the search API. */
export function OpportunityCard({ opportunity, variant = 'compact', number, reference = null, badge, children, onOpen }: OpportunityCardProps) {
  const meta = opportunity.category ? CATEGORY_META[categoryOf(opportunity.category)] : null
  const href = generatePath(ROUTES.opportunityDetail, { id: opportunity.id })
  const when = [
    opportunity.modality ? MODALITY_LABEL[opportunity.modality] : null,
    opportunity.timeSlots.map((slot) => TIME_SLOT_LABEL[slot]).join(', ') || null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <article
      aria-label={opportunity.title}
      className={`group overflow-hidden rounded-[24px] border border-line bg-surface transition hover:-translate-y-1 hover:shadow-card ${
        variant === 'featured' ? 'md:grid md:grid-cols-[0.95fr_1.05fr]' : 'p-3'
      } ${children ? 'flex h-full flex-col' : ''}`}
    >
      <OpportunityCover
        opportunity={opportunity}
        className={variant === 'featured' ? 'min-h-56 rounded-r-[160px]' : 'h-44 rounded-t-[110px]'}
      >
        {number !== undefined && (
          <span
            className={`absolute left-3 top-3 flex size-8 items-center justify-center rounded-full text-sm font-bold text-white shadow-soft ${meta?.dot ?? 'bg-brand'}`}
          >
            {number}
          </span>
        )}
        {badge && <div className="absolute bottom-3 right-3">{badge}</div>}
      </OpportunityCover>
      <div className={`${variant === 'featured' ? 'flex flex-col justify-between p-6' : 'space-y-3 px-2 pb-1 pt-4'}`}>
        {opportunity.origin === 'external' && opportunity.coverImage && <span className="inline-flex self-start rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep">{OPPORTUNITY_TYPE_LABEL[opportunity.type]}</span>}
        {meta && (
          <span className={`inline-flex self-start items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
            <span className={`size-2 rounded-full ${meta.dot}`} />
            {meta.label}
          </span>
        )}
        <div>
          <h3
            className={`font-display font-extrabold leading-tight text-ink ${variant === 'featured' ? 'text-2xl' : 'text-lg'}`}
          >
            {opportunity.title}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {opportunity.organization?.name ?? opportunity.institutionName ?? 'Institución externa'}
            {when ? ` · ${when}` : ''}
          </p>
          {opportunity.origin === 'external' && <FieldBadges fields={fieldsOf(opportunity)} className="mt-2" />}
          {variant === 'featured' && opportunity.schedule && (
            <p className="mt-2 text-sm leading-6 text-muted">{opportunity.schedule}</p>
          )}
        </div>
        <div className={`flex items-center justify-between gap-3 ${variant === 'featured' ? 'mt-5' : ''}`}>
          <span className="text-sm font-semibold text-success-text">{distanceOrPlace(opportunity)}</span>
          <Link
            to={href}
            state={{ reference }}
            onClick={onOpen}
            aria-label={`Ver ${opportunity.title}`}
            className={
              variant === 'featured'
                ? 'focus-ring inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-[15px] font-medium text-white transition hover:bg-brand-deep'
                : 'focus-ring text-sm font-semibold text-brand-deep hover:underline'
            }
          >
            {variant === 'featured' ? 'Ver detalle' : 'Ver'}
          </Link>
        </div>
      </div>
      {children && <div className="mt-3 flex-1 border-t border-line px-2 pb-1 pt-3">{children}</div>}
    </article>
  )
}
