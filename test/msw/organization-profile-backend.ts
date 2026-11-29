import { http, HttpResponse } from 'msw'
import type { ApiErrorBody } from '@/shared/api'
import { API_URL } from '@/shared/config'

/**
 * In-memory fake of oportunext-backend's `organizaciones` perfil API
 * (openspec/changes/add-perfil-organizacion/design.md): every field is
 * optional, and a request for another organization's id than the one seeded
 * here is rejected like the backend's ownership check would.
 */

const url = (path: string) => `${API_URL}${path}`

interface FakeOrganizationProfile {
  id: string
  name: string
  description: string | null
  causes: string[]
  /** Compatibility field of the backend: the first cause. */
  category: string | null
  department: string | null
  province: string | null
  district: string | null
  logoUrl: string | null
  galleryUrls: string[]
  socialLinks: string[]
  publishedOpportunities: { id: string; title: string; area: string }[]
}

function error(statusCode: number, code: string, extra: Partial<ApiErrorBody> = {}) {
  return HttpResponse.json({ statusCode, code, message: code, ...extra }, { status: statusCode })
}

export function createOrganizationProfileBackend(organizationId = 'org-1') {
  let counter = 0
  const next = (prefix: string) => `${prefix}-${++counter}`
  let profile: FakeOrganizationProfile = {
    id: organizationId,
    name: 'Techo Perú',
    description: null,
    causes: [],
    category: null,
    department: null,
    province: null,
    district: null,
    logoUrl: null,
    galleryUrls: [],
    socialLinks: [],
    publishedOpportunities: [],
  }
  const requests: { method: string; path: string }[] = []
  /** Cloudinary-style signed form (`POST` multipart) instead of a presigned `PUT`. */
  let signedUploads = false
  /** Every signed form the client posted, for assertions. */
  const signedForms: FormData[] = []

  async function bodyOf(request: Request): Promise<Record<string, unknown>> {
    const text = await request.text()
    return text ? (JSON.parse(text) as Record<string, unknown>) : {}
  }

  const handlers = [
    http.get(url(`/organizaciones/:id`), ({ params }) => {
      requests.push({ method: 'GET', path: `/organizaciones/${params.id}` })
      if (params.id !== organizationId) return error(404, 'NOT_FOUND')
      return HttpResponse.json(profile)
    }),

    http.put(url(`/organizaciones/:id`), async ({ params, request }) => {
      requests.push({ method: 'PUT', path: `/organizaciones/${params.id}` })
      if (params.id !== organizationId) return error(403, 'FORBIDDEN')
      const body = await bodyOf(request)
      profile = {
        ...profile,
        description: (body.description as string | null) ?? null,
        causes: (body.causes as string[] | undefined) ?? (body.category ? [String(body.category)] : []),
        category: (body.causes as string[] | undefined)?.[0] ?? (body.category as string | null) ?? null,
        department: (body.department as string | null) ?? null,
        province: (body.province as string | null) ?? null,
        district: (body.district as string | null) ?? null,
        socialLinks: (body.socialLinks as string[] | undefined) ?? [],
      }
      return HttpResponse.json(profile)
    }),

    http.post(url('/organizaciones/:id/imagenes/upload-url'), async ({ params, request }) => {
      if (params.id !== organizationId) return error(403, 'FORBIDDEN')
      const body = await bodyOf(request)
      const key = next(String(body.type))
      return HttpResponse.json(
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
              requiredHeaders: { 'Content-Type': String(body.contentType) },
              fields: {},
            },
      )
    }),

    http.post(url('/organizaciones/:id/imagenes/logo/confirmar'), async ({ params, request }) => {
      if (params.id !== organizationId) return error(403, 'FORBIDDEN')
      const body = await bodyOf(request)
      profile = { ...profile, logoUrl: `https://cdn.test/${body.key}` }
      return HttpResponse.json(profile)
    }),

    http.post(url('/organizaciones/:id/imagenes/galeria/confirmar'), async ({ params, request }) => {
      if (params.id !== organizationId) return error(403, 'FORBIDDEN')
      const body = await bodyOf(request)
      profile = { ...profile, galleryUrls: [...profile.galleryUrls, `https://cdn.test/${body.key}`] }
      return HttpResponse.json(profile)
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

    setProfile(partial: Partial<FakeOrganizationProfile>): void {
      profile = { ...profile, ...partial }
    },

    currentProfile() {
      return profile
    },
  }
}

export type OrganizationProfileBackend = ReturnType<typeof createOrganizationProfileBackend>
