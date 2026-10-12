import { apiRequest, type SessionUser, type TokenPair } from '@/shared/api'

export function requestTokenRefresh(refreshToken: string): Promise<TokenPair> {
  return apiRequest<TokenPair>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  })
}

export function fetchCurrentUser(): Promise<SessionUser> {
  return apiRequest<SessionUser>('/auth/me')
}
