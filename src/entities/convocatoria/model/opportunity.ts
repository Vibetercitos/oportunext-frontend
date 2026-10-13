import type { CategoryValue } from '@/entities/categoria/@x/convocatoria'

/**
 * Types of the opportunities API contract. Source of truth: the "Contrato de
 * la API" table in oportunext-backend
 * (openspec/changes/add-convocatorias-publicacion/design.md).
 */

/** `closed` is derived by the backend from the end date (America/Lima). */
export type OpportunityStatus = 'draft' | 'published' | 'closed' | 'removed'
export type Modality = 'in_person' | 'hybrid' | 'remote'
export type ImageKind = 'cover' | 'gallery'
export type RemovalOrigin = 'report' | 'admin'

export interface OpportunityImage {
  id: string
  url: string
}

export interface OpportunityLocation {
  districtCode: string | null
  district: string | null
  province: string | null
  department: string | null
  address: string | null
  lat: number | null
  lng: number | null
}

export interface Opportunity {
  id: string
  status: OpportunityStatus
  title: string
  description: string | null
  requirements: string | null
  category: CategoryValue | null
  skills: string[]
  modality: Modality | null
  schedule: string | null
  /** YYYY-MM-DD */
  startDate: string | null
  endDate: string | null
  slots: number | null
  location: OpportunityLocation | null
  coverImage: OpportunityImage | null
  gallery: OpportunityImage[]
  organization: { id: string; name: string }
  /** Never says who reported it. */
  removal: { reason: string; origin: RemovalOrigin; removedAt: string } | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

/** Editable fields; in a draft every one is optional except the title. */
export interface OpportunityInput {
  title?: string
  description?: string | null
  requirements?: string | null
  category?: CategoryValue | null
  skills?: string[]
  modality?: Modality | null
  schedule?: string | null
  startDate?: string | null
  endDate?: string | null
  slots?: number | null
  location?: OpportunityLocationInput | null
}

/** Location as the manager sends it; a draft may hold only part of it. */
export interface OpportunityLocationInput {
  districtCode: string | null
  address: string | null
  lat: number | null
  lng: number | null
}

/** Label and Badge tone of each status (tone names of `shared/ui` Badge). */
export const OPPORTUNITY_STATUS_META: Record<
  OpportunityStatus,
  { label: string; tone: 'success' | 'info' | 'danger' | 'neutral' }
> = {
  draft: { label: 'Borrador', tone: 'neutral' },
  published: { label: 'Publicada', tone: 'success' },
  closed: { label: 'Cerrada', tone: 'info' },
  removed: { label: 'Dada de baja', tone: 'danger' },
}

export const MODALITY_LABEL: Record<Modality, string> = {
  in_person: 'Presencial',
  hybrid: 'Híbrida',
  remote: 'Virtual',
}

/** Only drafts and open published opportunities can change. */
export function isEditable(status: OpportunityStatus): boolean {
  return status === 'draft' || status === 'published'
}

/** Rules shared with the backend (`Opportunity` domain). */
export const OPPORTUNITY_LIMITS = {
  titleMax: 120,
  descriptionMax: 5000,
  requirementsMax: 2000,
  scheduleMax: 120,
  addressMax: 200,
  skillMax: 40,
  skillsMaxCount: 15,
  slotsMin: 1,
  slotsMax: 1000,
  galleryMaxCount: 6,
  imageMaxBytes: 5 * 1024 * 1024,
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'],
} as const
