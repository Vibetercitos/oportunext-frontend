import { apiRequest } from '@/shared/api'

export interface Area {
  code: string
  name: string
}

/** District with its central point (or its province's when it has none). */
export interface District extends Area {
  lat: number | null
  lng: number | null
}

/** INEI territorial division (`ubicaciones` of the backend). */
export const locationApi = {
  departments: () => apiRequest<Area[]>('/locations/departments'),
  provinces: (departmentCode: string) => apiRequest<Area[]>(`/locations/departments/${departmentCode}/provinces`),
  districts: (provinceCode: string) => apiRequest<District[]>(`/locations/provinces/${provinceCode}/districts`),
}
