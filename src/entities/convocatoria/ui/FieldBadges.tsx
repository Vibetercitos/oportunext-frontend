import { FIELD_LABEL, type OpportunityField } from '../model/field'

export interface FieldBadgesProps {
  fields: readonly OpportunityField[]
  className?: string
}

/** Academic fields of an external opportunity; nothing when it has none. */
export function FieldBadges({ fields, className = '' }: FieldBadgesProps) {
  if (fields.length === 0) return null
  return (
    <ul aria-label="Área académica" className={`flex flex-wrap gap-1.5 ${className}`}>
      {fields.map((field) => (
        <li key={field} className="whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink">
          {FIELD_LABEL[field]}
        </li>
      ))}
    </ul>
  )
}
