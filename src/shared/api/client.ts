import { API_URL } from '@/shared/config'
import type { ApiErrorBody } from './contract'
import { ApiError, NetworkError } from './errors'

/**
 * Session behavior injected by `app`: shared cannot import entities or app
 * (FSD), so the client receives these functions instead.
 */
export interface ApiSessionHooks {
  getAccessToken: () => string | null
  /** Renews the session; false when the refresh token is no longer valid. */
  refreshSession: () => Promise<boolean>
  onSessionExpired: () => void
}

let hooks: ApiSessionHooks = {
  getAccessToken: () => null,
  refreshSession: async () => false,
  onSessionExpired: () => {},
}

export function configureApi(sessionHooks: ApiSessionHooks): void {
  hooks = sessionHooks
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /**
   * false for the public /auth endpoints: no access token is sent and a 401
   * is a final answer (wrong credentials, ended session), never a refresh.
   */
  auth?: boolean
  signal?: AbortSignal
}

/**
 * JSON request to the API. With `auth`, a 401 renews the session and retries
 * the request once; if the renewal fails, the session is closed.
 */
export async function apiRequest<T = void>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const auth = options.auth ?? true
  const response = await send(path, options, auth)
  if (response.ok) return parse<T>(response)

  if (response.status === 401 && auth) {
    if (await hooks.refreshSession()) {
      const retry = await send(path, options, auth)
      if (retry.ok) return parse<T>(retry)
      if (retry.status === 401) hooks.onSessionExpired()
      throw await toApiError(retry)
    }
    hooks.onSessionExpired()
  }
  throw await toApiError(response)
}

async function send(
  path: string,
  { method = 'GET', body, signal }: RequestOptions,
  auth: boolean,
): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const cookieSession = path === '/auth/login' || path === '/auth/refresh' || path === '/auth/logout'
  if (cookieSession) headers['X-Session-Mode'] = 'cookie'
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = auth ? hooks.getAccessToken() : null
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: cookieSession ? 'include' : 'omit',
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new NetworkError()
  }
}

async function parse<T>(response: Response): Promise<T> {
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

async function toApiError(response: Response): Promise<ApiError> {
  const retryAfter = response.headers.get('Retry-After')
  const retryAfterSeconds = retryAfter === null ? null : Number(retryAfter)
  try {
    const body = (await response.json()) as ApiErrorBody
    return new ApiError(body, retryAfterSeconds)
  } catch {
    return new ApiError(
      {
        statusCode: response.status,
        code: response.status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR',
        message: response.statusText,
      },
      retryAfterSeconds,
    )
  }
}
