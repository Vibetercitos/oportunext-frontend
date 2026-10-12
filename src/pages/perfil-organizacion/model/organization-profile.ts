/**
 * Copia literal de `interestOptions` en `pages/perfil/model/profile.ts`: FSD
 * no permite importar entre slices de `pages/`. Si el catálogo crece o lo
 * usa una tercera pantalla, se promueve a `shared/config` (design.md).
 */
export const categoryOptions = [
  { value: 'educacion', label: 'Educación' },
  { value: 'medio_ambiente', label: 'Medio ambiente' },
  { value: 'salud', label: 'Salud' },
  { value: 'cultura', label: 'Cultura' },
  { value: 'alimentacion', label: 'Alimentación' },
] as const

export interface PublishedOpportunity {
  id: string
  title: string
  area: string
}

export interface OrganizationProfile {
  id: string
  name: string
  description: string | null
  category: string | null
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
  category?: string | null
  department?: string | null
  province?: string | null
  district?: string | null
  socialLinks?: string[]
}
