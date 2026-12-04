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

/** "Cuándo": same vocabulary as the volunteer's availability. */
export const TIME_SLOTS = ['weekday_mornings', 'weekday_afternoons', 'weekday_evenings', 'weekends'] as const
export type TimeSlot = (typeof TIME_SLOTS)[number]

export const TIME_SLOT_LABEL: Record<TimeSlot, string> = {
  weekday_mornings: 'Mañanas',
  weekday_afternoons: 'Tardes',
  weekday_evenings: 'Noches',
  weekends: 'Fines de semana',
}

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
  timeSlots: TimeSlot[]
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
  /** Present on GET /opportunities/mine. */
  applicationCounts?: { total: number; pendingReview: number }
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
  timeSlots?: TimeSlot[]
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

/**
 * An opportunity as volunteers see it (`GET /opportunities`, backend
 * `convocatorias/busqueda`): only visible ones, never internal data.
 */
export interface OpportunitySummary {
  id: string
  /** `native`: published in oXtunity; `external`: from an official source, applied to on its site (ADR-023). */
  origin: OpportunityOrigin
  type: OpportunityType
  title: string
  category: CategoryValue | null
  modality: Modality | null
  timeSlots: TimeSlot[]
  schedule: string | null
  startDate: string | null
  endDate: string | null
  slots: number | null
  skills: string[]
  /** Null for external opportunities. */
  organization: { id: string; name: string } | null
  institutionName: string | null
  officialUrl: string | null
  funding: Funding | null
  destinationCountry: string | null
  studyLevels: StudyLevel[]
  eligibility: string | null
  place: { district: string; province: string; department: string } | null
  point: { lat: number; lng: number } | null
  coverImage: { url: string } | null
  /** From the search's reference point; null without one. */
  distanceKm: number | null
  publishedAt: string
}

export interface OpportunityDetail extends OpportunitySummary {
  description: string | null
  requirements: string | null
  address: string | null
  gallery: { url: string }[]
}

/** Where "cerca de mí" measured from; the browser location is never stored. */
export interface SearchReference {
  lat: number
  lng: number
  source: 'browser' | 'profile'
  /** "Wanchaq, Cusco" for a profile district. */
  place: string | null
}

export interface SearchResult {
  items: OpportunitySummary[]
  total: number
  page: number
  pageSize: number
  reference: SearchReference | null
}

export type OpportunityOrigin = 'native' | 'external'

export const OPPORTUNITY_TYPES = [
  'volunteering',
  'scholarship',
  'fellowship',
  'internship',
  'summer_school',
  'exchange',
  'research',
  'event',
  'competition',
  'leadership',
] as const
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number]

export const OPPORTUNITY_TYPE_LABEL: Record<OpportunityType, string> = {
  volunteering: 'Voluntariado',
  scholarship: 'Beca',
  fellowship: 'Fellowship',
  internship: 'Prácticas',
  summer_school: 'Curso de verano',
  exchange: 'Intercambio',
  research: 'Investigación',
  event: 'Evento',
  competition: 'Concurso',
  leadership: 'Liderazgo',
}

export type Funding = 'full' | 'partial' | 'none'
export const FUNDING_LABEL: Record<Funding, string> = {
  full: 'Financiamiento completo',
  partial: 'Financiamiento parcial',
  none: 'Sin financiamiento',
}

export type StudyLevel = 'undergraduate' | 'graduate' | 'masters' | 'doctorate' | 'postdoc' | 'professional'
export const STUDY_LEVEL_LABEL: Record<StudyLevel, string> = {
  undergraduate: 'Pregrado',
  graduate: 'Egresados',
  masters: 'Maestría',
  doctorate: 'Doctorado',
  postdoc: 'Posdoctorado',
  professional: 'Profesionales',
}

/** Who offers it: the organization in oXtunity or the external institution. */
export function publisherName(opportunity: Pick<OpportunitySummary, 'organization' | 'institutionName'>): string {
  return opportunity.organization?.name ?? opportunity.institutionName ?? ''
}

/** Where it happens and how far: "a 3.2 km de ti", "Wanchaq, Cusco" or "Virtual". */
export function distanceOrPlace(opportunity: OpportunitySummary): string {
  if (opportunity.origin === 'external') return opportunity.destinationCountry ?? 'Varios destinos'
  if (opportunity.distanceKm !== null) return `a ${opportunity.distanceKm} km de ti`
  if (opportunity.modality === 'remote') return 'Virtual'
  return opportunity.place ? `${opportunity.place.district}, ${opportunity.place.department}` : 'Sin ubicación'
}
