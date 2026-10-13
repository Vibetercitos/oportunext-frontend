import { http, HttpResponse } from 'msw'
import type { Opportunity, OpportunityInput } from '@/entities/convocatoria'
import type { FieldError } from '@/shared/api'
import { API_URL } from '@/shared/config'

/**
 * In-memory fake of oportunext-backend's `convocatorias/publicacion` and
 * `ubicaciones` APIs (openspec/changes/add-convocatorias-publicacion/design.md),
 * plus the Cloudinary upload and delivery endpoints. Same status rules and
 * `fields` errors as the backend, for one manager's organization.
 */

const url = (path: string) => `${API_URL}${path}`
export const CLOUDINARY_UPLOAD_URL = 'https://api.cloudinary.com/v1_1/test-cloud/image/upload'
const DELIVERY = 'https://res.cloudinary.com/test-cloud/image/upload'

const EMPTY_PNG = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='),
  (char) => char.charCodeAt(0),
)

export const DEPARTMENTS = [
  { code: '08', name: 'Cusco' },
  { code: '15', name: 'Lima' },
]
const PROVINCES: Record<string, { code: string; name: string }[]> = {
  '08': [{ code: '0801', name: 'Cusco' }],
  '15': [{ code: '1501', name: 'Lima' }],
}
const DISTRICTS: Record<string, { code: string; name: string; lat: number; lng: number }[]> = {
  '0801': [
    { code: '080101', name: 'Cusco', lat: -13.516667, lng: -71.978333 },
    { code: '080108', name: 'Wanchaq', lat: -13.521389, lng: -71.966667 },
  ],
  '1501': [{ code: '150122', name: 'Miraflores', lat: -12.121667, lng: -77.029722 }],
}

function placeOf(districtCode: string) {
  for (const department of DEPARTMENTS) {
    for (const province of PROVINCES[department.code]) {
      const district = DISTRICTS[province.code].find((d) => d.code === districtCode)
      if (district) return { district: district.name, province: province.name, department: department.name }
    }
  }
  return null
}

/** `ubicaciones`: Cusco (Cusco, Wanchaq) and Lima (Miraflores). */
export function locationHandlers() {
  return [
    http.get(url('/locations/departments'), () => HttpResponse.json(DEPARTMENTS)),
    http.get(url('/locations/departments/:code/provinces'), ({ params }) =>
      PROVINCES[params.code as string] ? HttpResponse.json(PROVINCES[params.code as string]) : error(404, 'NOT_FOUND'),
    ),
    http.get(url('/locations/provinces/:code/districts'), ({ params }) =>
      DISTRICTS[params.code as string] ? HttpResponse.json(DISTRICTS[params.code as string]) : error(404, 'NOT_FOUND'),
    ),
  ]
}

const CATEGORIES = ['education', 'environment', 'health', 'culture', 'animals', 'food']

function error(statusCode: number, code: string, fields?: FieldError[]) {
  return HttpResponse.json(
    { statusCode, code, message: code, ...(fields && { fields }) },
    { status: statusCode },
  )
}

const today = () => new Date().toISOString().slice(0, 10)

/** Same publication rules as the backend domain, in the same order. */
function publicationErrors(o: Opportunity): FieldError[] {
  const errors: FieldError[] = []
  const required = (field: string, missing: boolean) => missing && errors.push({ field, message: 'Required' })
  required('description', !o.description)
  required('requirements', !o.requirements)
  required('category', !o.category)
  required('skills', o.skills.length === 0)
  required('modality', !o.modality)
  required('schedule', !o.schedule)
  required('timeSlots', o.timeSlots.length === 0)
  required('startDate', !o.startDate)
  required('endDate', !o.endDate)
  required('slots', o.slots === null)
  if (o.modality && o.modality !== 'remote') {
    required('location.districtCode', !o.location?.districtCode)
    required('location.address', !o.location?.address)
    required('location.coordinates', o.location?.lat == null)
  }
  if (o.startDate && o.endDate && o.endDate < o.startDate) {
    errors.push({ field: 'endDate', message: 'Must be on or after startDate' })
  } else if (o.endDate && o.endDate < today()) {
    errors.push({ field: 'endDate', message: 'Must not be in the past' })
  }
  return errors
}

export function createOpportunityBackend(organization = { id: 'org-1', name: 'Techo Perú' }) {
  let counter = 0
  const next = (prefix: string) => `${prefix}-${String(++counter).padStart(4, '0')}-0000-4000-8000-000000000000`
  const rows = new Map<string, Opportunity>()
  const publicIds = new Map<string, string>()
  const state = {
    /** Answer of "Ubicar"; null simulates an address Nominatim does not know. */
    geocodeResult: { lat: -13.5208, lng: -71.9734 } as { lat: number; lng: number } | null,
    geocodeRequests: [] as { address: string; districtCode: string }[],
    uploads: [] as { publicId: string; fileName: string }[],
  }

  function apply(o: Opportunity, input: OpportunityInput): FieldError[] {
    if (input.title !== undefined && !input.title.trim()) return [{ field: 'title', message: 'Required' }]
    if (input.category && !CATEGORIES.includes(input.category)) return [{ field: 'category', message: 'Unsupported value' }]
    const code = input.location?.districtCode
    if (code && !placeOf(code)) return [{ field: 'location.districtCode', message: 'Unknown district' }]
    const { location, ...fields } = input
    Object.assign(o, Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)))
    if (location !== undefined) {
      o.location = location && {
        districtCode: location.districtCode,
        address: location.address,
        lat: location.lat,
        lng: location.lng,
        ...(location.districtCode
          ? placeOf(location.districtCode)!
          : { district: null, province: null, department: null }),
      }
    }
    if (o.modality === 'remote') o.location = null
    o.updatedAt = new Date().toISOString()
    return []
  }

  async function bodyOf<T>(request: Request): Promise<T> {
    const text = await request.text()
    return (text ? JSON.parse(text) : {}) as T
  }

  const find = (id: string) => rows.get(id)
  const editable = (o: Opportunity) => o.status === 'draft' || o.status === 'published'

  const handlers = [
    ...locationHandlers(),

    http.post(url('/opportunities/geocode'), async ({ request }) => {
      const body = await bodyOf<{ address: string; districtCode: string }>(request)
      state.geocodeRequests.push(body)
      if (!placeOf(body.districtCode)) return error(400, 'VALIDATION_ERROR', [{ field: 'districtCode', message: 'Unknown district' }])
      return HttpResponse.json({ location: state.geocodeResult })
    }),

    http.get(url('/opportunities/mine'), ({ request }) => {
      const status = new URL(request.url).searchParams.get('status')
      const items = [...rows.values()]
        .filter((o) => !status || o.status === status)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return HttpResponse.json({ items, total: items.length, page: 1, pageSize: 20 })
    }),
    http.get(url('/opportunities/mine/:id'), ({ params }) => {
      const o = find(params.id as string)
      return o ? HttpResponse.json(o) : error(404, 'NOT_FOUND')
    }),

    http.post(url('/opportunities'), async ({ request }) => {
      const body = await bodyOf<OpportunityInput>(request)
      const now = new Date(Date.now() + counter).toISOString()
      const o: Opportunity = {
        id: next('opp'),
        status: 'draft',
        title: '',
        description: null,
        requirements: null,
        category: null,
        skills: [],
        modality: null,
        schedule: null,
        timeSlots: [],
        startDate: null,
        endDate: null,
        slots: null,
        location: null,
        coverImage: null,
        gallery: [],
        organization,
        removal: null,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      }
      const errors = apply(o, { ...body, title: body.title ?? '' })
      if (errors.length) return error(400, 'VALIDATION_ERROR', errors)
      rows.set(o.id, o)
      return HttpResponse.json(o, { status: 201 })
    }),

    http.patch(url('/opportunities/:id'), async ({ params, request }) => {
      const current = find(params.id as string)
      if (!current) return error(404, 'NOT_FOUND')
      if (!editable(current)) return error(409, 'OPPORTUNITY_NOT_EDITABLE')
      const candidate = structuredClone(current)
      const errors = apply(candidate, await bodyOf<OpportunityInput>(request))
      if (errors.length) return error(400, 'VALIDATION_ERROR', errors)
      if (candidate.status === 'published') {
        const rules = publicationErrors(candidate)
        if (rules.length) return error(400, 'VALIDATION_ERROR', rules)
      }
      rows.set(candidate.id, candidate)
      return HttpResponse.json(candidate)
    }),

    http.post(url('/opportunities/:id/publish'), ({ params }) => {
      const o = find(params.id as string)
      if (!o) return error(404, 'NOT_FOUND')
      if (!editable(o)) return error(409, 'OPPORTUNITY_NOT_EDITABLE')
      const errors = publicationErrors(o)
      if (errors.length) return error(400, 'VALIDATION_ERROR', errors)
      if (o.status === 'draft') {
        o.status = 'published'
        o.publishedAt = new Date().toISOString()
      }
      return HttpResponse.json(o)
    }),

    http.post(url('/opportunities/:id/images/upload-signature'), async ({ params, request }) => {
      const o = find(params.id as string)
      if (!o) return error(404, 'NOT_FOUND')
      if (!editable(o)) return error(409, 'OPPORTUNITY_NOT_EDITABLE')
      const { kind } = await bodyOf<{ kind: string }>(request)
      if (kind === 'gallery' && o.gallery.length >= 6) {
        return error(400, 'VALIDATION_ERROR', [{ field: 'gallery', message: 'Must have at most 6 images' }])
      }
      return HttpResponse.json({
        uploadUrl: CLOUDINARY_UPLOAD_URL,
        fields: {
          public_id: `oportunext/opportunities/${o.id}/${next('img')}`,
          asset_folder: `oportunext/opportunities/${o.id}`,
          allowed_formats: 'jpg,png,webp',
          timestamp: '1791844301',
          api_key: 'test-key',
          signature: 'test-signature',
        },
      })
    }),

    http.post(CLOUDINARY_UPLOAD_URL, async ({ request }) => {
      const form = await request.formData()
      const file = form.get('file') as File
      const publicId = form.get('public_id') as string
      state.uploads.push({ publicId, fileName: file.name })
      return HttpResponse.json({ public_id: publicId, format: file.type.split('/')[1], bytes: file.size })
    }),

    http.post(url('/opportunities/:id/images'), async ({ params, request }) => {
      const o = find(params.id as string)
      if (!o) return error(404, 'NOT_FOUND')
      if (!editable(o)) return error(409, 'OPPORTUNITY_NOT_EDITABLE')
      const { kind, publicId } = await bodyOf<{ kind: string; publicId: string }>(request)
      if (!publicId.startsWith(`oportunext/opportunities/${o.id}/`)) {
        return error(400, 'VALIDATION_ERROR', [{ field: 'publicId', message: 'Not allowed' }])
      }
      const image = { id: next('image'), url: `${DELIVERY}/${publicId}` }
      publicIds.set(image.id, publicId)
      if (kind === 'cover') o.coverImage = image
      else o.gallery = [...o.gallery, image]
      return HttpResponse.json(o)
    }),

    http.delete(url('/opportunities/:id/images/:imageId'), ({ params }) => {
      const o = find(params.id as string)
      if (!o) return error(404, 'NOT_FOUND')
      if (!editable(o)) return error(409, 'OPPORTUNITY_NOT_EDITABLE')
      if (o.coverImage?.id === params.imageId) o.coverImage = null
      else if (o.gallery.some((image) => image.id === params.imageId)) {
        o.gallery = o.gallery.filter((image) => image.id !== params.imageId)
      } else return error(404, 'NOT_FOUND')
      return HttpResponse.json(o)
    }),

    http.get(`${DELIVERY}/*`, () =>
      HttpResponse.arrayBuffer(EMPTY_PNG.buffer, { headers: { 'Content-Type': 'image/png' } }),
    ),
  ]

  return {
    handlers,
    state,
    all: () => [...rows.values()],
    get: (id: string) => rows.get(id),
    /** Stores an opportunity as the backend would return it. */
    seed(partial: Partial<Opportunity> & { title: string }): Opportunity {
      const now = new Date(Date.now() + ++counter).toISOString()
      const o: Opportunity = {
        id: next('opp'),
        status: 'draft',
        description: null,
        requirements: null,
        category: null,
        skills: [],
        modality: null,
        schedule: null,
        timeSlots: [],
        startDate: null,
        endDate: null,
        slots: null,
        location: null,
        coverImage: null,
        gallery: [],
        organization,
        removal: null,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
        ...partial,
      }
      rows.set(o.id, o)
      return o
    },
  }
}

export type OpportunityBackend = ReturnType<typeof createOpportunityBackend>

/** YYYY-MM-DD, `days` from today. */
export function daysFromToday(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)
}
