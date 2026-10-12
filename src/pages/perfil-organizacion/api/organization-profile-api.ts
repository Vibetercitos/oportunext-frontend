import { apiRequest } from '@/shared/api'
import type { OrganizationProfile, SaveOrganizationProfilePayload } from '../model/organization-profile'

export interface UploadTarget {
  uploadUrl: string
  key: string
  expiresInSeconds: number
  requiredHeaders: Record<string, string>
}

export type OrganizationImageType = 'logo' | 'gallery'

export const organizationProfileApi = {
  get: (organizationId: string) =>
    apiRequest<OrganizationProfile>(`/organizaciones/${organizationId}`),
  save: (organizationId: string, payload: SaveOrganizationProfilePayload) =>
    apiRequest<OrganizationProfile>(`/organizaciones/${organizationId}`, {
      method: 'PUT',
      body: payload,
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
    apiRequest<OrganizationProfile>(`/organizaciones/${organizationId}/imagenes/logo/confirmar`, {
      method: 'POST',
      body: { key },
    }),
  confirmGalleryImage: (organizationId: string, key: string) =>
    apiRequest<OrganizationProfile>(`/organizaciones/${organizationId}/imagenes/galeria/confirmar`, {
      method: 'POST',
      body: { key },
    }),
}

export async function uploadToTarget(file: File, target: UploadTarget): Promise<void> {
  const response = await fetch(target.uploadUrl, {
    method: 'PUT',
    headers: target.requiredHeaders,
    body: file,
  })
  if (!response.ok) throw new Error('UPLOAD_FAILED')
}
