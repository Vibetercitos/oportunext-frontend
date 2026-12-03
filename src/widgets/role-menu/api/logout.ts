import { apiRequest } from '@/shared/api'

/** Public and idempotent: it works even with the access token expired. */
export function requestLogout(): Promise<void> {
  return apiRequest('/auth/logout', {
    method: 'POST',
    auth: false,
  })
}
