import { http, HttpResponse } from 'msw'
import type { ApiErrorBody } from '@/shared/api'
import { API_URL } from '@/shared/config'
import { locationHandlers } from './opportunity-backend'

/**
 * In-memory fake of oportunext-backend's `perfiles` API, following the
 * "Contrato HTTP" table of oportunext-backend's design.md for add-perfiles:
 * `isComplete` requires firstName, lastName, documentType, documentNumber,
 * birthDate, department+province+district, skills, interests, experience,
 * bio and availability — profile photo, banner, gallery and CV never affect
 * it (update-perfil-foto-opcional).
 */

const url = (path: string) => `${API_URL}${path}`

interface FakeSkill {
  label: string
  source: 'catalog' | 'free_text'
}

interface FakeProfile {
  id: string
  userId: string
  firstName: string | null
  lastName: string | null
  documentType: string | null
  documentNumber: string | null
  birthDate: string | null
  department: string | null
  province: string | null
  district: string | null
  profilePhotoUrl: string | null
  bannerPhotoUrl: string | null
  galleryPhotoUrls: string[]
  skills: FakeSkill[]
  interests: string[]
  experience: string | null
  bio: string | null
  availability: string | null
  hasCv: boolean
}

const REQUIRED_SAVE_FIELDS = ['firstName', 'lastName', 'documentType', 'documentNumber'] as const

function error(statusCode: number, code: string, extra: Partial<ApiErrorBody> = {}) {
  return HttpResponse.json({ statusCode, code, message: code, ...extra }, { status: statusCode })
}

function emptyProfile(): FakeProfile {
  return {
    id: null as unknown as string,
    userId: 'volunteer-1',
    firstName: null,
    lastName: null,
    documentType: null,
    documentNumber: null,
    birthDate: null,
    department: null,
    province: null,
    district: null,
    profilePhotoUrl: null,
    bannerPhotoUrl: null,
    galleryPhotoUrls: [],
    skills: [],
    interests: [],
    experience: null,
    bio: null,
    availability: null,
    hasCv: false,
  }
}

function view(profile: FakeProfile) {
  const missingFields: string[] = []
  if (!profile.firstName) missingFields.push('firstName')
  if (!profile.lastName) missingFields.push('lastName')
  if (!profile.documentType) missingFields.push('documentType')
  if (!profile.documentNumber) missingFields.push('documentNumber')
  if (!profile.birthDate) missingFields.push('birthDate')
  if (!profile.department || !profile.province || !profile.district) missingFields.push('location')
  if (profile.skills.length === 0) missingFields.push('skills')
  if (profile.interests.length === 0) missingFields.push('interests')
  if (!profile.experience) missingFields.push('experience')
  if (!profile.bio) missingFields.push('bio')
  if (!profile.availability) missingFields.push('availability')

  return { ...profile, isComplete: missingFields.length === 0, missingFields }
}

export function createProfileBackend() {
  let profile = emptyProfile()
  let counter = 0
  const next = (prefix: string) => `${prefix}-${++counter}`
  const forced = new Map<string, () => Response>()
  /** Cloudinary-style signed form (`POST` multipart) instead of a presigned `PUT`. */
  let signedUploads = false
  const uploadTarget = (key: string, contentType: string) =>
    signedUploads
      ? {
          method: 'POST',
          uploadUrl: url(`/__upload__/${key}`),
          key,
          expiresInSeconds: 3600,
          requiredHeaders: {},
          fields: { public_id: key, signature: 'signed' },
        }
      : {
          method: 'PUT',
          uploadUrl: url(`/__upload__/${key}`),
          key,
          expiresInSeconds: 300,
          requiredHeaders: { 'Content-Type': contentType },
          fields: {},
        }
  /** Every signed form the client posted, for assertions. */
  const signedForms: FormData[] = []
  /** Every request received, for assertions (e.g. the client never sent it). */
  const requests: { method: string; path: string }[] = []

  async function bodyOf(request: Request): Promise<Record<string, unknown>> {
    const text = await request.text()
    return text ? (JSON.parse(text) as Record<string, unknown>) : {}
  }

  function intercept(method: string, path: string) {
    requests.push({ method, path })
    const response = forced.get(`${method} ${path}`)
    if (response) {
      forced.delete(`${method} ${path}`)
      return response()
    }
    return null
  }

  const handlers = [
    ...locationHandlers(),
    http.get(url('/perfil'), () => {
      const forcedResponse = intercept('GET', '/perfil')
      if (forcedResponse) return forcedResponse
      return HttpResponse.json(view(profile))
    }),

    http.put(url('/perfil'), async ({ request }) => {
      const forcedResponse = intercept('PUT', '/perfil')
      if (forcedResponse) return forcedResponse
      const body = await bodyOf(request)
      const missing = REQUIRED_SAVE_FIELDS.filter((field) => !body[field])
      if (missing.length > 0) {
        return error(400, 'VALIDATION_ERROR', {
          fields: missing.map((field) => ({ field, message: 'Required' })),
        })
      }
      profile = {
        ...profile,
        firstName: String(body.firstName),
        lastName: String(body.lastName),
        documentType: String(body.documentType),
        documentNumber: String(body.documentNumber),
        birthDate: (body.birthDate as string | null) ?? null,
        department: (body.department as string | null) ?? null,
        province: (body.province as string | null) ?? null,
        district: (body.district as string | null) ?? null,
        skills: (body.skills as FakeSkill[] | undefined) ?? [],
        interests: (body.interests as string[] | undefined) ?? [],
        experience: (body.experience as string | null) ?? null,
        bio: (body.bio as string | null) ?? null,
        availability: (body.availability as string | null) ?? null,
      }
      return HttpResponse.json(view(profile))
    }),

    http.post(url('/perfil/cv/upload-url'), () =>
      HttpResponse.json(uploadTarget(next('cv'), 'application/pdf')),
    ),

    http.post(url('/perfil/cv/confirmar'), () => {
      profile = { ...profile, hasCv: true }
      return HttpResponse.json(view(profile))
    }),

    http.post(url('/perfil/imagenes/upload-url'), async ({ request }) => {
      const body = await bodyOf(request)
      return HttpResponse.json(uploadTarget(next(String(body.type)), String(body.contentType)))
    }),

    http.post(url('/perfil/imagenes/confirmar'), async ({ request }) => {
      const body = await bodyOf(request)
      const photoUrl = `https://cdn.test/${body.key}`
      if (body.type === 'profile_photo') profile = { ...profile, profilePhotoUrl: photoUrl }
      if (body.type === 'banner') profile = { ...profile, bannerPhotoUrl: photoUrl }
      if (body.type === 'gallery') {
        profile = { ...profile, galleryPhotoUrls: [...profile.galleryPhotoUrls, photoUrl] }
      }
      return HttpResponse.json(view(profile))
    }),

    // Stands in for the presigned S3 PUT the client uploads the file to.
    http.put(url('/__upload__/:key'), () => new HttpResponse(null, { status: 200 })),

    // Stands in for Cloudinary's signed upload form.
    http.post(url('/__upload__/:key'), async ({ request, params }) => {
      signedForms.push(await request.formData())
      return HttpResponse.json({ public_id: params.key })
    }),

    // Stands in for the CDN the client renders uploaded images from.
    http.get('https://cdn.test/*', () => new HttpResponse(null, { status: 200 })),
  ]

  return {
    handlers,

    requestsTo(path: string) {
      return requests.filter((r) => r.path === path)
    },

    useSignedUploads(): void {
      signedUploads = true
    },

    signedForms() {
      return signedForms
    },

    setProfile(partial: Partial<FakeProfile>): void {
      profile = { ...profile, ...partial }
    },

    currentProfile() {
      return view(profile)
    },

    failNext(method: 'GET' | 'PUT' | 'POST', path: string, response: () => Response): void {
      forced.set(`${method} ${path}`, response)
    },
  }
}

export type ProfileBackend = ReturnType<typeof createProfileBackend>
