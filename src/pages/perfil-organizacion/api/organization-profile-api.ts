import { toCategoryValues } from '@/entities/categoria'
import { apiRequest, type UploadTarget } from '@/shared/api'
import type { OrganizationProfile, SaveOrganizationProfilePayload } from '../model/organization-profile'

type OrganizationResponse = Omit<OrganizationProfile, 'causes'> & {
  causes?: string[]
  category?: string | null
}

/** The current backend returns only `category`, maybe with a legacy Spanish code. */
function toOrganization({ category, causes, ...response }: OrganizationResponse): OrganizationProfile {
  return { ...response, causes: toCategoryValues(causes?.length ? causes : category ? [category] : []) }
}

const organizationRequest = (path: string, init?: Parameters<typeof apiRequest>[1]) =>
  apiRequest<OrganizationResponse>(path, init).then(toOrganization)

export { uploadToTarget } from '@/shared/api'

export type OrganizationImageType = 'logo' | 'gallery'

export const organizationProfileApi = {
  get: (organizationId: string) =>
    organizationRequest(`/organizaciones/${organizationId}`),
  save: (organizationId: string, payload: SaveOrganizationProfilePayload) =>
    organizationRequest(`/organizaciones/${organizationId}`, {
      method: 'PUT',
      body: { ...payload, category: payload.causes?.[0] ?? null },
    }),
  requestImageUpload: (organizationId: string, type: OrganizationImageType, file: File) =>
    apiRequest<UploadTarget>(`/organizaciones/${organizationId}/imagenes/upload-url`, {
      method: 'POST',
      body: {
        type,
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      },
    }),
  confirmLogo: (organizationId: string, key: string) =>
    organizationRequest(`/organizaciones/${organizationId}/imagenes/logo/confirmar`, {
      method: 'POST',
      body: { key },
    }),
  confirmGalleryImage: (organizationId: string, key: string) =>
    organizationRequest(`/organizaciones/${organizationId}/imagenes/galeria/confirmar`, {
      method: 'POST',
      body: { key },
    }),
}
