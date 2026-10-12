import { apiRequest } from '@/shared/api'

/** Public and idempotent: it works even with the access token expired. */
export function requestLogout(refreshToken: string): Promise<void> {
  return apiRequest('/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  })
}
