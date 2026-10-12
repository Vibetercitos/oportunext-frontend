import { api } from '@/shared/api'
import type {
  PresignedUrlResponse,
  SaveProfileInput,
  VolunteerProfile,
} from '../model/profile'

export const profileApi = {
  async getProfile(): Promise<VolunteerProfile> {
    return api.get<VolunteerProfile>('/perfil')
  },

  async saveProfile(input: SaveProfileInput): Promise<VolunteerProfile> {
    return api.put<VolunteerProfile>('/perfil', input)
  },

  async requestCvUploadUrl(): Promise<PresignedUrlResponse> {
    return api.post<PresignedUrlResponse>('/perfil/cv/upload-url')
  },

  async confirmCvUpload(key: string): Promise<VolunteerProfile> {
    return api.post<VolunteerProfile>('/perfil/cv/confirmar', { key })
  },

  async requestImageUploadUrl(
    type: 'profile_photo' | 'banner' | 'gallery',
    contentType: string,
  ): Promise<PresignedUrlResponse> {
    return api.post<PresignedUrlResponse>('/perfil/imagenes/upload-url', { type, contentType })
  },

  async confirmImageUpload(
    type: 'profile_photo' | 'banner' | 'gallery',
    key: string,
  ): Promise<VolunteerProfile> {
    return api.post<VolunteerProfile>('/perfil/imagenes/confirmar', { type, key })
  },
}
