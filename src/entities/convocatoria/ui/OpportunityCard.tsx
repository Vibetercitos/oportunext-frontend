import { generatePath, Link } from 'react-router'
import { CATEGORY_META, categoryOf } from '@/entities/categoria/@x/convocatoria'
import { ROUTES } from '@/shared/config'
import {
  distanceOrPlace,
  MODALITY_LABEL,
  type OpportunitySummary,
  type SearchReference,
  TIME_SLOT_LABEL,
} from '../model/opportunity'

export interface OpportunityCardProps {
  opportunity: OpportunitySummary
  variant?: 'featured' | 'compact'
  /** Number of its marker on the map. */
  number?: number
  /** Passed to the detail so it can show the same distance. */
  reference?: SearchReference | null
}

/** Card of the "Descubrir" mock over an opportunity from the search API. */
export function OpportunityCard({ opportunity, variant = 'compact', number, reference = null }: OpportunityCardProps) {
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
      className={`group overflow-hidden rounded-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-card ${
        variant === 'featured' ? 'md:grid md:grid-cols-[0.95fr_1.05fr]' : ''
      }`}
    >
      <div className={`relative min-h-48 ${meta?.gradient ?? 'bg-neutral-soft'}`}>
        {opportunity.coverImage && (
          <img src={opportunity.coverImage.url} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        {number !== undefined && (
          <span
            className={`absolute left-3 top-3 flex size-8 items-center justify-center rounded-full text-sm font-bold text-white shadow-soft ${meta?.dot ?? 'bg-brand'}`}
          >
            {number}
          </span>
        )}
      </div>
      <div className="space-y-4 p-5">
        {meta && (
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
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
            {opportunity.organization.name}
            {when ? ` · ${when}` : ''}
          </p>
          {variant === 'featured' && opportunity.schedule && (
            <p className="mt-2 text-sm leading-6 text-muted">{opportunity.schedule}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-success-text">{distanceOrPlace(opportunity)}</span>
          <Link
            to={href}
            state={{ reference }}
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
    </article>
  )
}
