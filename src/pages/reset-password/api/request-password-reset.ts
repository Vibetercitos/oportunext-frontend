import { apiRequest } from '@/shared/api'

/** 202 whether the account exists or not. */
export function requestPasswordReset(email: string): Promise<void> {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false,
  })
}
