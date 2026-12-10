/**
 * Academic fields of external opportunities (backend add-clasificacion-areas,
 * ADR-026): the six OECD Fields of R&D plus "any field". Codes come from the
 * API; labels are the student-friendly names of the labeling guide v1.1.
 */
export const OPPORTUNITY_FIELDS = [
  'engineering',
  'natural_sciences',
  'medical_sciences',
  'agricultural_sciences',
  'social_sciences',
  'humanities',
  'any_field',
] as const
export type OpportunityField = (typeof OPPORTUNITY_FIELDS)[number]

export const FIELD_LABEL: Record<OpportunityField, string> = {
  engineering: 'Ingeniería y Tecnología',
  natural_sciences: 'Ciencias Naturales',
  medical_sciences: 'Ciencias de la Salud',
  agricultural_sciences: 'Agrarias y Alimentos',
  social_sciences: 'Ciencias Sociales',
  humanities: 'Artes y Humanidades',
  any_field: 'Abierta a todas las carreras',
}

/** At most two fields, and `any_field` alone (the backend rejects the rest). */
export const MAX_FIELDS = 2

/** Fields of an opportunity; [] when it has none or the API is older. */
export function fieldsOf(opportunity: { fields?: readonly OpportunityField[] }): OpportunityField[] {
  return [...(opportunity.fields ?? [])]
}

/**
 * Toggles a field following the guide: `any_field` replaces the others, any
 * other field replaces `any_field`, and a third one is refused (null).
 */
export function toggleField(selected: readonly OpportunityField[], field: OpportunityField): OpportunityField[] | null {
  if (selected.includes(field)) return selected.filter((f) => f !== field)
  if (field === 'any_field') return ['any_field']
  const rest = selected.filter((f) => f !== 'any_field')
  return rest.length >= MAX_FIELDS ? null : [...rest, field]
}
