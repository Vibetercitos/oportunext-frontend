export type ApplicationStatus = 'submitted' | 'in_review' | 'accepted' | 'rejected' | 'withdrawn'

export interface OpportunitySummary {
  title: string
  organizationName: string
  category: string
}

export interface Application {
  id: string
  opportunityId: string
  status: ApplicationStatus
  createdAt: string
  updatedAt: string
  opportunity: OpportunitySummary | null
}

export interface ApplicationPage {
  items: Application[]
  total: number
  page: number
  pageSize: number
  counts: { all: number; active: number; resolved: number; accepted: number }
}

export interface ApplicantProfile {
  userId: string
  firstName: string | null
  lastName: string | null
  birthDate: string | null
  department: string | null
  province: string | null
  district: string | null
  profilePhotoUrl: string | null
  bannerPhotoUrl: string | null
  galleryPhotoUrls: string[]
  skills: { label: string; source: 'catalog' | 'free_text' }[]
  interests: string[]
  experience: string | null
  bio: string | null
  availability: string | null
  hasCv: boolean
}

export interface Applicant {
  application: Pick<Application, 'id' | 'status' | 'createdAt'> & Partial<Pick<Application, 'opportunityId' | 'updatedAt'>>
  profile: ApplicantProfile
}

export interface ApplicantPage {
  items: Applicant[]
  total: number
  page: number
  pageSize: number
}

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Enviada',
  in_review: 'En revisión',
  accepted: 'Aceptada',
  rejected: 'Rechazada',
  withdrawn: 'Retirada',
}
