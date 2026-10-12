import { apiRequest } from '@/shared/api'

export interface RegisterVolunteerRequest {
  email: string
  password: string
  consentAccepted: boolean
  consentVersion: string
}

/** Creates the account; it does not sign in (201 without tokens). */
export function registerVolunteer(request: RegisterVolunteerRequest): Promise<void> {
  return apiRequest('/auth/register', { method: 'POST', body: request, auth: false })
}
