export interface SkillItem {
  label: string
  source: 'catalog' | 'free_text'
}

export interface VolunteerProfile {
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
  skills: SkillItem[]
  interests: string[]
  experience: string | null
  bio: string | null
  availability: string | null
  hasCv: boolean
  isComplete: boolean
  missingFields: string[]
}

export type SaveProfileInput = Pick<
  VolunteerProfile,
  | 'firstName'
  | 'lastName'
  | 'documentType'
  | 'documentNumber'
  | 'birthDate'
  | 'department'
  | 'province'
  | 'district'
  | 'skills'
  | 'interests'
  | 'experience'
  | 'bio'
  | 'availability'
>

export interface PresignedUrlResponse {
  uploadUrl: string
  key: string
  expiresInSeconds: number
  requiredHeaders: Record<string, string>
}
