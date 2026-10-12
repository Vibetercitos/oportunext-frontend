import { apiRequest } from '@/shared/api'
import type { SaveProfilePayload, VolunteerProfile } from '../model/profile'

export interface UploadTarget {
  uploadUrl: string
  key: string
  expiresInSeconds: number
  requiredHeaders: Record<string, string>
}

export type ProfileImageType = 'profile_photo' | 'banner' | 'gallery'

export const profileApi = {
  get: () => apiRequest<VolunteerProfile>('/perfil'),
  save: (payload: SaveProfilePayload) =>
    apiRequest<VolunteerProfile>('/perfil', { method: 'PUT', body: payload }),
  requestCvUpload: (file: File) =>
    apiRequest<UploadTarget>('/perfil/cv/upload-url', {
      method: 'POST',
      body: {
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      },
    }),
  confirmCv: (key: string) =>
    apiRequest<VolunteerProfile>('/perfil/cv/confirmar', {
      method: 'POST',
      body: { key },
    }),
  requestImageUpload: (type: ProfileImageType, file: File) =>
    apiRequest<UploadTarget>('/perfil/imagenes/upload-url', {
      method: 'POST',
      body: {
        type,
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      },
    }),
  confirmImage: (type: ProfileImageType, key: string) =>
    apiRequest<VolunteerProfile>('/perfil/imagenes/confirmar', {
      method: 'POST',
      body: { type, key },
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
