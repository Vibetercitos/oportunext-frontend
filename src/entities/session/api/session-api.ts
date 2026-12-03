import { apiRequest, type SessionUser } from '@/shared/api'

export function requestTokenRefresh(legacyToken?: string): Promise<{ accessToken: string }> {
  return apiRequest<{ accessToken: string }>('/auth/refresh', {
    method: 'POST',
    ...(legacyToken && { body: { refreshToken: legacyToken } }),
    auth: false,
  })
}

export function fetchCurrentUser(): Promise<SessionUser> {
  return apiRequest<SessionUser>('/auth/me')
}
