import type { OpportunitySummary } from '@/entities/convocatoria'

export interface Recommendation {
  opportunity: OpportunitySummary
  /** Affinity from 0 to 100. */
  score: number
  reasons: string[]
  warnings: string[]
}

/** `GET /recommendations` of the backend (Matching IA, ADR-018). */
export interface Recommendations {
  modelVersion: string
  profileComplete: boolean
  warnings: string[]
  items: Recommendation[]
}
