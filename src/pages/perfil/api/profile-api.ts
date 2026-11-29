import { toCategoryValues } from '@/entities/categoria'
import { apiRequest, type UploadTarget } from '@/shared/api'
import type { SaveProfilePayload, VolunteerProfile } from '../model/profile'

type ProfileResponse = Omit<VolunteerProfile, 'interests'> & { interests: string[] }

/** The current backend may still return the legacy Spanish codes of the interests. */
function toProfile(response: ProfileResponse): VolunteerProfile {
  return { ...response, interests: toCategoryValues(response.interests) }
}

const profileRequest = (path: string, init?: Parameters<typeof apiRequest>[1]) =>
  apiRequest<ProfileResponse>(path, init).then(toProfile)

export { uploadToTarget } from '@/shared/api'

export type ProfileImageType = 'profile_photo' | 'banner' | 'gallery'

export const profileApi = {
  get: () => profileRequest('/perfil'),
  save: (payload: SaveProfilePayload) =>
    profileRequest('/perfil', { method: 'PUT', body: payload }),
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
    profileRequest('/perfil/cv/confirmar', {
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
    profileRequest('/perfil/imagenes/confirmar', {
      method: 'POST',
      body: { type, key },
    }),
}
