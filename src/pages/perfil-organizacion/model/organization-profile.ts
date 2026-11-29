import type { CategoryValue } from '@/entities/categoria'

/** An organization works in up to 3 causes of the single catalog (`entities/categoria`). */
export const MAX_ORGANIZATION_CAUSES = 3

export interface PublishedOpportunity {
  id: string
  title: string
  area: string
}

export interface OrganizationProfile {
  id: string
  name: string
  description: string | null
  causes: CategoryValue[]
  department: string | null
  province: string | null
  district: string | null
  logoUrl: string | null
  galleryUrls: string[]
  socialLinks: string[]
  publishedOpportunities: PublishedOpportunity[]
}

export interface SaveOrganizationProfilePayload {
  description?: string | null
  causes?: CategoryValue[]
  /** The first cause, for the backend that still reads one value. */
  category?: CategoryValue | null
  department?: string | null
  province?: string | null
  district?: string | null
  socialLinks?: string[]
}
