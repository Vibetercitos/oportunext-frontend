import { http, HttpResponse } from 'msw'
import type { OpportunityDetail, SearchReference } from '@/entities/convocatoria'
import { API_URL } from '@/shared/config'
import { locationHandlers } from './opportunity-backend'

/**
 * In-memory fake of oportunext-backend's `convocatorias/busqueda`
 * (openspec/changes/add-convocatorias-busqueda/design.md): visible
 * opportunities only, the same filters, "cerca de mí" with real distances,
 * and the detail. Every opportunity here is visible.
 */

const url = (path: string) => `${API_URL}${path}`


export const WANCHAQ = { lat: -13.521389, lng: -71.966667 }

/** A visible opportunity plus the INEI code of its district (null if remote). */
export type FakeOpportunity = OpportunityDetail & { districtCode: string | null }

const plain = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** Great-circle distance in km (the backend uses earthdistance). */
function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

let counter = 0

/** A complete in-person opportunity in Wanchaq; override what the test needs. */
export function fakeOpportunity(overrides: Partial<FakeOpportunity> = {}): FakeOpportunity {
  counter += 1
  return {
    id: `00000000-0000-4000-8000-${String(counter).padStart(12, '0')}`,
    title: `Convocatoria ${counter}`,
    category: 'education',
    modality: 'in_person',
    timeSlots: ['weekends'],
    schedule: 'Sábados de 9:00 a 12:00',
    startDate: '2026-11-01',
    endDate: '2026-12-15',
    slots: 10,
    skills: ['Paciencia'],
    organization: { id: 'org-1', name: 'Techo Perú' },
    origin: 'native',
    type: 'volunteering',
    institutionName: null,
    officialUrl: null,
    funding: null,
    destinationCountry: null,
    studyLevels: [],
    eligibility: null,
    deadlineEstimated: false,
    place: { district: 'Wanchaq', province: 'Cusco', department: 'Cusco' },
    point: WANCHAQ,
    coverImage: null,
    distanceKm: null,
    publishedAt: new Date(Date.UTC(2026, 9, 1) + counter * 60_000).toISOString(),
    description: 'Acompañarás a niñas y niños en sesiones de lectura.',
    requirements: 'Mayor de edad.',
    address: 'Av. Tullumayo 123',
    gallery: [],
    districtCode: '080108',
    ...overrides,
  }
}

export function createSearchBackend(opportunities: FakeOpportunity[] = []) {
  const state = {
    opportunities,
    /** District names written in the volunteer's profile; null = none. */
    profilePoint: null as { lat: number; lng: number; place: string } | null,
    requests: [] as URLSearchParams[],
    /** Answer of `GET /recommendations`; 'error' answers 500. Empty by default. */
    recommendations: {
      modelVersion: 'content-v1',
      profileComplete: true,
      warnings: [] as string[],
      items: [] as Array<{ id?: string; opportunity: unknown; score: number; reasons: string[]; warnings: string[] }>,
    } as
      | 'error'
      | {
          modelVersion: string
          profileComplete: boolean
          warnings: string[]
          items: Array<{ id?: string; opportunity: unknown; score: number; reasons: string[]; warnings: string[] }>
        },
    /** Ids received by `POST /recommendations/:id/click`, in order. */
    clicks: [] as string[],
    /** Whether that endpoint answers 500. */
    clickFails: false,
  }

  function referenceOf(params: URLSearchParams): SearchReference | 'missing' | null {
    const near = params.get('near')
    if (near === 'here') {
      return { lat: Number(params.get('lat')), lng: Number(params.get('lng')), source: 'browser', place: null }
    }
    if (near === 'profile') {
      if (!state.profilePoint) return 'missing'
      const { lat, lng, place } = state.profilePoint
      return { lat, lng, source: 'profile', place }
    }
    return null
  }

  const list = (params: URLSearchParams, name: string) => params.get(name)?.split(',').filter(Boolean) ?? []

  const withDistance = (o: FakeOpportunity, reference: SearchReference | null) => ({
    ...o,
    distanceKm: reference && o.point ? Math.round(distanceKm(reference, o.point) * 10) / 10 : null,
  })

  const summary = ({ description: _d, requirements: _r, address: _a, gallery: _g, districtCode: _c, ...rest }: FakeOpportunity) =>
    rest

  const handlers = [
    ...locationHandlers(),

    http.get(url('/recommendations'), () =>
      state.recommendations === 'error'
        ? HttpResponse.json({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'INTERNAL_ERROR' }, { status: 500 })
        : HttpResponse.json(state.recommendations),
    ),

    http.post(url('/recommendations/:id/click'), ({ params }) => {
      state.clicks.push(String(params.id))
      return state.clickFails
        ? HttpResponse.json({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'INTERNAL_ERROR' }, { status: 500 })
        : new HttpResponse(null, { status: 204 })
    }),

    http.get(url('/opportunities'), ({ request }) => {
      const params = new URL(request.url).searchParams
      state.requests.push(params)
      const reference = referenceOf(params)
      if (reference === 'missing') {
        return HttpResponse.json(
          { statusCode: 400, code: 'PROFILE_LOCATION_MISSING', message: 'PROFILE_LOCATION_MISSING' },
          { status: 400 },
        )
      }
      const q = params.get('q')
      const categories = list(params, 'category')
      const modalities = list(params, 'modality')
      const slots = list(params, 'timeSlot')
      const types = list(params, 'type')
      const fields = list(params, 'field')
      const deadlineFrom = params.get('deadlineFrom')
      const deadlineTo = params.get('deadlineTo')
      const area = params.get('district') ?? params.get('province') ?? params.get('department')
      const includeRemote = params.get('includeRemote') === 'true'
      const radiusKm = Number(params.get('radiusKm') ?? 10)

      let items = state.opportunities
        .filter((o) => !q || plain(`${o.title} ${o.description} ${o.skills.join(' ')}`).includes(plain(q)))
        .filter((o) => !categories.length || (o.category && categories.includes(o.category)))
        .filter((o) => !modalities.length || (o.modality && modalities.includes(o.modality)))
        .filter((o) => !slots.length || o.timeSlots.some((slot) => slots.includes(slot)))
        .filter((o) => !types.length || types.includes(o.type))
        // Like the backend: shares a field, or is open to any field; [] never matches.
        .filter((o) => !fields.length || (o.fields ?? []).some((f) => f === 'any_field' || fields.includes(f)))
        .filter((o) => !deadlineFrom || !deadlineTo || (o.endDate !== null && o.endDate >= deadlineFrom && o.endDate <= deadlineTo))
        .filter(
          (o) =>
            !area ||
            o.districtCode?.startsWith(area) ||
            (includeRemote && o.modality === 'remote'),
        )
        .map((o) => withDistance(o, reference))
      if (reference) {
        items = items
          .filter((o) => o.modality !== 'remote' && o.distanceKm !== null && o.distanceKm <= radiusKm)
          .sort((a, b) => a.distanceKm! - b.distanceKm!)
      } else if (deadlineFrom) {
        items = items.sort((a, b) => a.endDate!.localeCompare(b.endDate!))
      } else {
        items = items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      }
      const page = Number(params.get('page') ?? 1)
      const pageSize = Number(params.get('pageSize') ?? 20)
      return HttpResponse.json({
        items: items.slice((page - 1) * pageSize, page * pageSize).map(summary),
        total: items.length,
        page,
        pageSize,
        reference,
      })
    }),

    http.get(url('/opportunities/:id'), ({ params, request }) => {
      const found = state.opportunities.find((o) => o.id === params.id)
      if (!found) {
        return HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'NOT_FOUND' }, { status: 404 })
      }
      const reference = referenceOf(new URL(request.url).searchParams)
      const { districtCode: _c, ...detail } = withDistance(found, reference === 'missing' ? null : reference)
      return HttpResponse.json(detail)
    }),
  ]

  return { handlers, state }
}

export type SearchBackend = ReturnType<typeof createSearchBackend>
