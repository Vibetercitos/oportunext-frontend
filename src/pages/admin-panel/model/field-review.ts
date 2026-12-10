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

export function confidenceLabel(confidence: number | null): string {
  return confidence === null ? 'Reglas' : `${Math.round(confidence * 100)} %`
}
