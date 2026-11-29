import { apiRequest, type SessionUser } from '@/shared/api'

/** PATCH /auth/me: changes the names of the signed-in account. */
export function renameAccount(body: { firstName: string; lastName: string }): Promise<SessionUser> {
  return apiRequest<SessionUser>('/auth/me', { method: 'PATCH', body })
}
