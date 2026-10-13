import { CATEGORY_META, type CategoryValue, categoryOf } from '@/entities/categoria'
import {
  MODALITY_LABEL,
  type Modality,
  type OpportunityImage,
  TIME_SLOT_LABEL,
  type TimeSlot,
} from '@/entities/convocatoria'

export interface OpportunityPreviewProps {
  title: string
  category: CategoryValue | null
  skills: string[]
  modality: Modality
  timeSlots: TimeSlot[]
  slots: string
  organizationName: string
  place: string | null
  coverImage: OpportunityImage | null
  galleryCount: number
}

/** "Así la verán los voluntarios": updates while the manager writes. */
export function OpportunityPreview({
  title,
  category,
  skills,
  modality,
  timeSlots,
  slots,
  organizationName,
  place,
  coverImage,
  galleryCount,
}: OpportunityPreviewProps) {
  const meta = category ? CATEGORY_META[categoryOf(category)] : null

  return (
    <article aria-label="Vista previa" className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
      <div className={`relative flex min-h-40 items-end justify-between p-4 ${meta?.gradient ?? 'bg-neutral-soft'}`}>
        {coverImage && <img src={coverImage.url} alt="" className="absolute inset-0 size-full object-cover" />}
        <span className="relative rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">
          {meta?.label ?? 'Sin categoría'}
        </span>
        {galleryCount > 0 && (
          <span className="relative rounded-full bg-ink/80 px-3 py-1 text-xs font-bold text-white">
            +{galleryCount} {galleryCount === 1 ? 'foto' : 'fotos'}
          </span>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl font-extrabold">{title.trim() || 'Título de la convocatoria'}</h3>
        <p className="mt-1 text-sm text-muted">
          {organizationName}
          {modality !== 'remote' && place ? ` · ${place}` : ''}
        </p>
        {skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">{skills[0]}</span>
            {skills.length > 1 && (
              <span className="rounded-full bg-neutral-soft px-3 py-1 text-xs font-semibold text-muted">
                +{skills.length - 1}
              </span>
            )}
          </div>
        )}
        <p className="mt-3 text-sm text-muted">
          {MODALITY_LABEL[modality].toLowerCase()}
          {timeSlots.length > 0 && ` · ${timeSlots.map((slot) => TIME_SLOT_LABEL[slot].toLowerCase()).join(', ')}`}
          {slots ? ` · ${slots} cupos` : ''}
        </p>
      </div>
    </article>
  )
}
