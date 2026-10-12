import type { Role } from '@/shared/api'
import { HOME_BY_ROLE } from '@/shared/config'
import { safeInternalPath } from './safe-redirect'

/**
 * Where to go after logging in: the internal route that was requested
 * (`?from=`) or the role's home. The login page and the guard of the public
 * routes both use it, so they always agree on the destination.
 */
export function postLoginPath(from: string | null, role: Role): string {
  return safeInternalPath(from) ?? HOME_BY_ROLE[role]
}
