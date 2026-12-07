import { http, HttpResponse, type JsonBodyType } from 'msw'
import type {
  AccountLinkType,
  ApiErrorBody,
  Role,
  SessionUser,
} from '@/shared/api'
import { API_URL } from '@/shared/config'

/**
 * In-memory fake of oportunext-backend's identity API, following the
 * "Contrato de la API" table of oportunext-backend's archived change
 * openspec/changes/archive/2026-10-12-add-identidad-auth/design.md. Refresh token
 * rotation is strict (no 30-second grace), so tests catch any reuse.
 */

export const CONSENT_VERSION = '2026-12'
export const PASSWORD = 'Contrasena-segura1!'

interface FakeUser extends SessionUser {
  firstName: string | null
  lastName: string | null
  password: string | null
  isActive: boolean
}

interface RefreshRecord {
  userId: string
  replaced: boolean
  revoked: boolean
}

const url = (path: string) => `${API_URL}${path}`

function error(
  statusCode: number,
  code: string,
  extra: Partial<ApiErrorBody> = {},
  headers?: Record<string, string>,
) {
  return HttpResponse.json(
    { statusCode, code, message: code, ...extra },
    { status: statusCode, headers },
  )
}

export function createIdentityBackend() {
  let counter = 0
  const next = (prefix: string) => `${prefix}-${++counter}`

  const users = new Map<string, FakeUser>()
  const accessTokens = new Map<string, { userId: string; expired: boolean }>()
  const refreshTokens = new Map<string, RefreshRecord>()
  let cookieToken: string | null = null
  const links = new Map<string, { userId: string; type: AccountLinkType; used: boolean }>()
  const forced = new Map<string, () => Response>()
  /** Every request received, for assertions. */
  const requests: { method: string; path: string; body: unknown; cookieMode?: boolean; credentials?: RequestCredentials }[] = []

  const findByEmail = (email: string) =>
    [...users.values()].find((u) => u.email === email.trim().toLowerCase())

  function issueSession(user: FakeUser) {
    const accessToken = next('access')
    const refreshToken = next('refresh')
    accessTokens.set(accessToken, { userId: user.id, expired: false })
    refreshTokens.set(refreshToken, { userId: user.id, replaced: false, revoked: false })
    cookieToken = refreshToken
    return { accessToken, refreshToken }
  }

  function sessionUser(user: FakeUser): SessionUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      needsName: !user.firstName || !user.lastName,
      role: user.role,
      organization: user.organization,
    }
  }

  function authenticate(request: Request): FakeUser | Response {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const record = token ? accessTokens.get(token) : undefined
    if (!record || record.expired) return error(401, 'UNAUTHENTICATED')
    return users.get(record.userId)!
  }

  async function bodyOf(request: Request): Promise<Record<string, unknown>> {
    const text = await request.text()
    return text ? (JSON.parse(text) as Record<string, unknown>) : {}
  }

  /** Records the request and returns a forced response if one was set. */
  function intercept(method: string, path: string, body: unknown, request?: Request) {
    requests.push({ method, path, body, cookieMode: request?.headers.get('X-Session-Mode') === 'cookie', credentials: request?.credentials })
    const response = forced.get(`${method} ${path}`)
    if (response) {
      forced.delete(`${method} ${path}`)
      return response()
    }
    return null
  }

  const passwordTooShort = (password: unknown) =>
    typeof password !== 'string' || [...password].length < 10

  /** Same rule as the backend's PersonName. */
  const invalidNames = (body: Record<string, unknown>) =>
    (['firstName', 'lastName'] as const)
      .filter((field) => {
        const value = typeof body[field] === 'string' ? (body[field] as string).trim().replace(/\s+/g, ' ') : ''
        return value.length < 2 || value.length > 80
      })
      .map((field) => ({ field, message: 'Must be between 2 and 80 characters' }))
  const cleanName = (value: unknown) => String(value).trim().replace(/\s+/g, ' ')

  const handlers = [
    http.post(url('/auth/register'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('POST', '/auth/register', body)
      if (forcedResponse) return forcedResponse
      if (passwordTooShort(body.password)) {
        return error(400, 'VALIDATION_ERROR', {
          fields: [{ field: 'password', message: 'too short' }],
        })
      }
      const nameErrors = invalidNames(body)
      if (nameErrors.length > 0) return error(400, 'VALIDATION_ERROR', { fields: nameErrors })
      if (body.consentVersion !== CONSENT_VERSION) return error(400, 'CONSENT_VERSION_MISMATCH')
      if (findByEmail(String(body.email))) return error(409, 'EMAIL_ALREADY_REGISTERED')
      const id = next('user')
      users.set(id, {
        id,
        email: String(body.email).trim().toLowerCase(),
        firstName: cleanName(body.firstName),
        lastName: cleanName(body.lastName),
        role: 'volunteer',
        organization: null,
        password: String(body.password),
        isActive: true,
      })
      return new HttpResponse(null, { status: 201 })
    }),

    http.post(url('/auth/login'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('POST', '/auth/login', body, request)
      if (forcedResponse) return forcedResponse
      const user = findByEmail(String(body.email))
      if (!user || !user.isActive || user.password === null || user.password !== body.password) {
        return error(401, 'INVALID_CREDENTIALS')
      }
      const tokens = issueSession(user)
      return HttpResponse.json(request.headers.get('X-Session-Mode') === 'cookie'
        ? { accessToken: tokens.accessToken, user: sessionUser(user) }
        : { ...tokens, user: sessionUser(user) })
    }),

    http.post(url('/auth/refresh'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('POST', '/auth/refresh', body, request)
      if (forcedResponse) return forcedResponse
      const cookieMode = request.headers.get('X-Session-Mode') === 'cookie'
      const token = cookieMode ? (cookieToken ?? String(body.refreshToken)) : String(body.refreshToken)
      const record = token ? refreshTokens.get(token) : undefined
      if (!record || record.revoked) return error(401, 'INVALID_REFRESH_TOKEN')
      if (record.replaced) {
        // Reuse: revoke every session of the account.
        for (const other of refreshTokens.values()) {
          if (other.userId === record.userId) other.revoked = true
        }
        return error(401, 'INVALID_REFRESH_TOKEN')
      }
      const user = users.get(record.userId)!
      if (!user.isActive) return error(401, 'INVALID_REFRESH_TOKEN')
      record.replaced = true
      const tokens = issueSession(user)
      return HttpResponse.json(cookieMode ? { accessToken: tokens.accessToken } : tokens)
    }),

    http.post(url('/auth/logout'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('POST', '/auth/logout', body, request)
      if (forcedResponse) return forcedResponse
      const token = request.headers.get('X-Session-Mode') === 'cookie' ? cookieToken : String(body.refreshToken)
      const record = token ? refreshTokens.get(token) : undefined
      if (record) record.revoked = true
      if (request.headers.get('X-Session-Mode') === 'cookie') cookieToken = null
      return new HttpResponse(null, { status: 204 })
    }),

    http.get(url('/auth/me'), ({ request }) => {
      const forcedResponse = intercept('GET', '/auth/me', null)
      if (forcedResponse) return forcedResponse
      const user = authenticate(request)
      if (user instanceof Response) return user
      return HttpResponse.json(sessionUser(user))
    }),

    http.patch(url('/auth/me'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('PATCH', '/auth/me', body)
      if (forcedResponse) return forcedResponse
      const user = authenticate(request)
      if (user instanceof Response) return user
      const nameErrors = invalidNames(body)
      if (nameErrors.length > 0) return error(400, 'VALIDATION_ERROR', { fields: nameErrors })
      user.firstName = cleanName(body.firstName)
      user.lastName = cleanName(body.lastName)
      return HttpResponse.json(sessionUser(user))
    }),

    http.post(url('/auth/verify-link'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('POST', '/auth/verify-link', body)
      if (forcedResponse) return forcedResponse
      const link = links.get(String(body.token))
      if (!link || link.used || link.type !== body.type) {
        return error(400, 'INVALID_OR_EXPIRED_LINK')
      }
      return new HttpResponse(null, { status: 204 })
    }),

    ...(['set-password', 'reset-password'] as const).map((path) =>
      http.post(url(`/auth/${path}`), async ({ request }) => {
        const body = await bodyOf(request)
        const forcedResponse = intercept('POST', `/auth/${path}`, body)
        if (forcedResponse) return forcedResponse
        const type: AccountLinkType = path === 'set-password' ? 'set_password' : 'password_reset'
        if (passwordTooShort(body.password)) {
          return error(400, 'VALIDATION_ERROR', {
            fields: [{ field: 'password', message: 'too short' }],
          })
        }
        const link = links.get(String(body.token))
        if (!link || link.used || link.type !== type) return error(400, 'INVALID_OR_EXPIRED_LINK')
        link.used = true
        users.get(link.userId)!.password = String(body.password)
        return new HttpResponse(null, { status: 204 })
      }),
    ),

    http.post(url('/auth/forgot-password'), async ({ request }) => {
      const body = await bodyOf(request)
      const forcedResponse = intercept('POST', '/auth/forgot-password', body)
      if (forcedResponse) return forcedResponse
      const user = findByEmail(String(body.email))
      if (user) links.set(next('reset'), { userId: user.id, type: 'password_reset', used: false })
      return new HttpResponse(null, { status: 202 })
    }),
  ]

  return {
    handlers,
    requests,

    addUser(params: {
      email: string
      role?: Role
      password?: string | null
      organization?: SessionUser['organization']
      /** Pass null to simulate an account created before names were asked for. */
      firstName?: string | null
      lastName?: string | null
    }): FakeUser {
      const id = next('user')
      const user: FakeUser = {
        id,
        email: params.email,
        firstName: params.firstName === undefined ? 'Ana' : params.firstName,
        lastName: params.lastName === undefined ? 'Torres' : params.lastName,
        role: params.role ?? 'volunteer',
        organization: params.organization ?? null,
        password: params.password === undefined ? PASSWORD : params.password,
        isActive: true,
      }
      users.set(id, user)
      return user
    },

    /** Session issued as if the user had logged in. */
    sessionFor(user: FakeUser) {
      return { ...issueSession(user), user: sessionUser(user) }
    },

    issueLink(user: FakeUser, type: AccountLinkType): string {
      const token = next(type)
      links.set(token, { userId: user.id, type, used: false })
      return token
    },

    expireAccessTokens(): void {
      for (const record of accessTokens.values()) record.expired = true
    },

    revokeRefreshTokens(): void {
      for (const record of refreshTokens.values()) record.revoked = true
    },

    isRefreshTokenActive(token: string): boolean {
      const record = refreshTokens.get(token)
      return !!record && !record.revoked && !record.replaced
    },

    serverRefreshToken(): string | null {
      return cookieToken
    },

    clearServerCookie(): void {
      cookieToken = null
    },

    passwordOf(email: string): string | null | undefined {
      return findByEmail(email)?.password
    },

    /** Forces the next response of an endpoint, e.g. 429 or a network error. */
    failNext(method: 'GET' | 'POST' | 'PATCH', path: string, response: () => Response): void {
      forced.set(`${method} ${path}`, response)
    },

    requestsTo(path: string) {
      return requests.filter((r) => r.path === path)
    },
  }
}

export type IdentityBackend = ReturnType<typeof createIdentityBackend>

export const responses = {
  tooManyRequests: (retryAfterSeconds = 120) =>
    error(429, 'TOO_MANY_REQUESTS', {}, { 'Retry-After': String(retryAfterSeconds) }),
  networkError: () => HttpResponse.error(),
  json: (status: number, body: JsonBodyType) => HttpResponse.json(body, { status }),
}
