import type { OpportunityField } from '@/entities/convocatoria'

/** An item of `GET /admin/opportunities/field-review` (backend add-clasificacion-areas). */
export interface FieldReviewItem {
  id: string
  title: string
  institution: string | null
  source: string | null
  officialUrl: string | null
  /** What the classifier suggested; [] = no field. */
  fields: OpportunityField[]
  /** Highest probability; null when only the keyword rules answered. */
  confidence: number | null
  modelVersion: string | null
  classifiedAt: string | null
}

/**
 * Friendly names of the ingestion sources, by the codes the backend stores
 * (they mix hyphens and underscores); an unknown code is shown as is.
 */
export const SOURCE_LABEL: Record<string, string> = {
  'fundacion-carolina': 'Fundación Carolina',
  erasmus_mundus: 'Erasmus Mundus',
  daad: 'DAAD',
  pronabec: 'PRONABEC',
  prociencia: 'PROCIENCIA',
}

export function sourceLabel(source: string | null): string {
  return source ? (SOURCE_LABEL[source] ?? source) : '—'
}

/** 0.17 → "0,17"; null (keyword rules only) → "Reglas". */
export function confidenceLabel(confidence: number | null): string {
  return confidence === null ? 'Reglas' : confidence.toFixed(2).replace('.', ',')
}
