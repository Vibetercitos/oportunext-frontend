import { CATEGORY_VALUES, type CategoryValue } from '@/entities/categoria'
import { type Modality, OPPORTUNITY_TYPES, type OpportunityType, TIME_SLOTS, type TimeSlot } from '@/entities/convocatoria'

export const RADII_KM = [5, 10, 25, 50] as const
export type RadiusKm = (typeof RADII_KM)[number]

const MODALITIES: Modality[] = ['in_person', 'hybrid', 'remote']

/** Everything the page filters by; it lives in the URL. */
export interface SearchFilters {
  q: string
  categories: CategoryValue[]
  modalities: Modality[]
  types: OpportunityType[]
  timeSlots: TimeSlot[]
  department: string
  province: string
  district: string
  includeRemote: boolean
  near: boolean
  radiusKm: RadiusKm
  page: number
  view: 'lista' | 'mapa'
}

function listOf<T extends string>(params: URLSearchParams, name: string, allowed: readonly T[]): T[] {
  const values = params.get(name)?.split(',') ?? []
  return values.filter((value): value is T => (allowed as readonly string[]).includes(value))
}

export function filtersFrom(params: URLSearchParams): SearchFilters {
  const radius = Number(params.get('radiusKm'))
  return {
    q: params.get('q') ?? '',
    categories: listOf(params, 'category', CATEGORY_VALUES),
    modalities: listOf(params, 'modality', MODALITIES),
    types: listOf(params, 'type', OPPORTUNITY_TYPES),
    timeSlots: listOf(params, 'timeSlot', TIME_SLOTS),
    department: params.get('department') ?? '',
    province: params.get('province') ?? '',
    district: params.get('district') ?? '',
    includeRemote: params.get('includeRemote') === 'true',
    near: params.get('near') === 'on',
    radiusKm: (RADII_KM as readonly number[]).includes(radius) ? (radius as RadiusKm) : 10,
    page: Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1),
    view: params.get('view') === 'mapa' ? 'mapa' : 'lista',
  }
}

/** URL of the page: only what differs from the defaults. */
export function paramsFrom(filters: SearchFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.categories.length) params.set('category', filters.categories.join(','))
  if (filters.modalities.length) params.set('modality', filters.modalities.join(','))
  if (filters.types.length) params.set('type', filters.types.join(','))
  if (filters.timeSlots.length) params.set('timeSlot', filters.timeSlots.join(','))
  if (filters.department) params.set('department', filters.department)
  if (filters.province) params.set('province', filters.province)
  if (filters.district) params.set('district', filters.district)
  if (filters.includeRemote) params.set('includeRemote', 'true')
  if (filters.near) params.set('near', 'on')
  if (filters.radiusKm !== 10) params.set('radiusKm', String(filters.radiusKm))
  if (filters.page > 1) params.set('page', String(filters.page))
  if (filters.view === 'mapa') params.set('view', 'mapa')
  return params
}

/** Browser location for "cerca de mí": never stored, never in the URL. */
export type BrowserPosition =
  | { status: 'pending' }
  | { status: 'granted'; lat: number; lng: number }
  | { status: 'denied' }

/** Query of `GET /opportunities`; null while the browser location is pending. */
export function apiQueryFrom(
  filters: SearchFilters,
  position: BrowserPosition | null,
  pageSize: number,
): string | null {
  const params = paramsFrom({ ...filters, near: false, view: 'lista' })
  params.set('pageSize', String(pageSize))
  if (filters.near) {
    if (!position || position.status === 'pending') return null
    if (position.status === 'granted') {
      params.set('near', 'here')
      params.set('lat', String(position.lat))
      params.set('lng', String(position.lng))
    } else {
      params.set('near', 'profile')
    }
    params.set('radiusKm', String(filters.radiusKm))
  }
  return params.toString()
}

export function hasFilters(filters: SearchFilters): boolean {
  return (
    filters.q.trim() !== '' ||
    filters.categories.length > 0 ||
    filters.modalities.length > 0 ||
    filters.types.length > 0 ||
    filters.timeSlots.length > 0 ||
    filters.department !== '' ||
    filters.includeRemote ||
    filters.near
  )
}
