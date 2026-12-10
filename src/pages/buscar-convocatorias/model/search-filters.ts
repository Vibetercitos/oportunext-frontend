import { CATEGORY_VALUES, type CategoryValue } from '@/entities/categoria'
import {
  type Modality,
  OPPORTUNITY_FIELDS,
  OPPORTUNITY_TYPES,
  type OpportunityField,
  type OpportunityType,
  TIME_SLOTS,
  type TimeSlot,
} from '@/entities/convocatoria'

export const RADII_KM = [5, 10, 25, 50] as const
export type RadiusKm = (typeof RADII_KM)[number]

const MODALITIES: Modality[] = ['in_person', 'hybrid', 'remote']

/** Everything the page filters by; it lives in the URL. */
export interface SearchFilters {
  q: string
  categories: CategoryValue[]
  modalities: Modality[]
  types: OpportunityType[]
  /** Academic fields (`field`); only for external opportunities. */
  fields: OpportunityField[]
  timeSlots: TimeSlot[]
  department: string
  province: string
  district: string
  near: boolean
  radiusKm: RadiusKm
  page: number
  view: 'lista' | 'mapa' | 'calendario'
  /** Month of the calendar (YYYY-MM); '' = the current month in Lima. */
  month: string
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
    fields: listOf(params, 'field', OPPORTUNITY_FIELDS),
    timeSlots: listOf(params, 'timeSlot', TIME_SLOTS),
    department: params.get('department') ?? '',
    province: params.get('province') ?? '',
    district: params.get('district') ?? '',
    near: params.get('near') === 'on',
    radiusKm: (RADII_KM as readonly number[]).includes(radius) ? (radius as RadiusKm) : 10,
    page: Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1),
    view: params.get('view') === 'mapa' ? 'mapa' : params.get('view') === 'calendario' ? 'calendario' : 'lista',
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(params.get('mes') ?? '') ? params.get('mes')! : '',
  }
}

/** URL of the page: only what differs from the defaults. */
export function paramsFrom(filters: SearchFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.categories.length) params.set('category', filters.categories.join(','))
  if (filters.modalities.length) params.set('modality', filters.modalities.join(','))
  if (filters.types.length) params.set('type', filters.types.join(','))
  if (filters.fields.length) params.set('field', filters.fields.join(','))
  if (filters.timeSlots.length) params.set('timeSlot', filters.timeSlots.join(','))
  if (filters.department) params.set('department', filters.department)
  if (filters.province) params.set('province', filters.province)
  if (filters.district) params.set('district', filters.district)
  if (filters.near) params.set('near', 'on')
  if (filters.radiusKm !== 10) params.set('radiusKm', String(filters.radiusKm))
  if (filters.page > 1) params.set('page', String(filters.page))
  if (filters.view !== 'lista') params.set('view', filters.view)
  if (filters.view === 'calendario' && filters.month) params.set('mes', filters.month)
  return params
}

/** Only volunteering chosen: native opportunities have no academic field. */
export function onlyVolunteering(types: readonly OpportunityType[]): boolean {
  return types.length > 0 && types.every((type) => type === 'volunteering')
}

/** Causes apply to volunteering: shown with no type chosen or when volunteering is among them. */
export function showsCauses(types: readonly OpportunityType[]): boolean {
  return types.length === 0 || types.includes('volunteering')
}

/** Current month in Lima (YYYY-MM), the calendar's default. */
export function currentMonth(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit' })
    .format(now)
    .slice(0, 7)
}

/** First and last day of a YYYY-MM month. */
export function monthRange(month: string): { from: string; to: string } {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number]
  const last = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` }
}

/** The month `delta` months away from a YYYY-MM month. */
export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number]
  const date = new Date(Date.UTC(year, monthNumber - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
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
  const params = paramsFrom({ ...filters, near: false, view: 'lista', ...(filters.view === 'calendario' && { page: 1 }) })
  params.set('pageSize', String(pageSize))
  if (onlyVolunteering(filters.types)) params.delete('field')
  if (!showsCauses(filters.types)) params.delete('category')
  // With a place, virtual ones come only if the «Virtual» modality is chosen.
  if (filters.department && filters.modalities.includes('remote')) params.set('includeRemote', 'true')
  if (filters.view === 'calendario') {
    const { from, to } = monthRange(filters.month || currentMonth())
    params.set('deadlineFrom', from)
    params.set('deadlineTo', to)
  }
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
    filters.fields.length > 0 ||
    filters.timeSlots.length > 0 ||
    filters.department !== '' ||
    filters.near
  )
}
