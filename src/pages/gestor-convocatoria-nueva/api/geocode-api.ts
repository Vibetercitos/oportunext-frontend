import { apiRequest } from '@/shared/api'

/** Only when the manager presses "Ubicar": Nominatim forbids autocomplete. */
export const geocodeApi = {
  geocode: (address: string, districtCode: string) =>
    apiRequest<{ location: { lat: number; lng: number } | null }>('/opportunities/geocode', {
      method: 'POST',
      body: { address, districtCode },
    }),
}
