/**
 * Types of the identity API contract. Source of truth: the "Contrato de la
 * API" table in oportunext-backend
 * (openspec/changes/archive/2026-10-12-add-identidad-auth/design.md); the
 * behavior is in its main specs `identidad` and `organizaciones`.
 */

export type Role = 'volunteer' | 'manager' | 'admin'

export interface SessionUser {
  id: string
  email: string
  /** Optional while the backend that returns them is not deployed. */
  firstName?: string | null
  lastName?: string | null
  /** True for accounts created before the names were asked for. */
  needsName?: boolean
  role: Role
  organization: { id: string; name: string } | null
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface LoginResponse {
  accessToken: string
  /** Present only in the temporary legacy API mode; the browser never stores it. */
  refreshToken?: string
  user: SessionUser
}

export type AccountLinkType = 'set_password' | 'password_reset'

export interface FieldError {
  field: string
  message: string
}

export interface ApiErrorBody {
  statusCode: number
  code: string
  message: string
  fields?: FieldError[]
}

/** Paginated list of the API contract. */
export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
