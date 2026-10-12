import { type AccountLinkType, apiRequest } from '@/shared/api'

const PATH_BY_TYPE: Record<AccountLinkType, string> = {
  set_password: '/auth/set-password',
  password_reset: '/auth/reset-password',
}

/** Checks the link without using it (204 or INVALID_OR_EXPIRED_LINK). */
export function verifyLink(token: string, type: AccountLinkType): Promise<void> {
  return apiRequest('/auth/verify-link', {
    method: 'POST',
    body: { token, type },
    auth: false,
  })
}

export function setPasswordFromLink(
  type: AccountLinkType,
  token: string,
  password: string,
): Promise<void> {
  return apiRequest(PATH_BY_TYPE[type], {
    method: 'POST',
    body: { token, password },
    auth: false,
  })
}
