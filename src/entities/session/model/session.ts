import { useSyncExternalStore } from 'react'
import {
  isApiError,
  NetworkError,
  type LoginResponse,
  type SessionUser,
} from '@/shared/api'
import { onStorageKeyChange, withLock } from '@/shared/lib/cross-tab'
import { fetchCurrentUser, requestTokenRefresh } from '../api/session-api'

export type SessionStatus =
  /** Restoring the session after a reload. */
  | 'restoring'
  | 'authenticated'
  | 'anonymous'
  /** The API could not be reached while restoring; the session is kept. */
  | 'unavailable'

export interface SessionState {
  status: SessionStatus
  user: SessionUser | null
}

/** A UI hint only. The refresh credential lives in an HttpOnly cookie. */
export const SESSION_MARKER_KEY = 'oportunext.session'
const LEGACY_REFRESH_TOKEN_KEY = 'oportunext.refreshToken'
const REFRESH_LOCK = 'oportunext-session-refresh'

let state: SessionState = { status: 'restoring', user: null }
const listeners = new Set<() => void>()

/** Only in memory: an XSS cannot read it after the tab is closed. */
let accessToken: string | null = null
let refreshInFlight: Promise<boolean> | null = null

function setState(next: SessionState): void {
  state = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSessionState(): SessionState {
  return state
}

export function useSession(): SessionState {
  return useSyncExternalStore(subscribe, getSessionState)
}

export function getAccessToken(): string | null {
  return accessToken
}

export function hasSession(): boolean {
  return localStorage.getItem(SESSION_MARKER_KEY) === '1'
}

export function startSession(login: LoginResponse): void {
  accessToken = login.accessToken
  localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY)
  localStorage.setItem(SESSION_MARKER_KEY, '1')
  setState({ status: 'authenticated', user: login.user })
}

/** Replaces the signed-in user, e.g. after renaming the account. */
export function updateSessionUser(user: SessionUser): void {
  if (state.status !== 'authenticated') return
  setState({ status: 'authenticated', user })
}

/**
 * Clears the session in this tab. Removing the marker also closes the
 * session in the other tabs (storage event).
 */
export function endSession(): void {
  accessToken = null
  localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY)
  localStorage.removeItem(SESSION_MARKER_KEY)
  setState({ status: 'anonymous', user: null })
}

/**
 * Renews the access token. Requests of this tab share one renewal in flight,
 * and tabs take turns through a lock: each one renews with the newest refresh
 * cookie, so a replaced token is never reused (the backend would revoke every
 * session). Returns false if the session can no longer be renewed; network
 * errors are thrown, so a down API does not log the user out.
 */
export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= withLock(REFRESH_LOCK, renewWithNewestToken).finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function renewWithNewestToken(): Promise<boolean> {
  // The browser reads the newest cookie after acquiring the cross-tab lock.
  if (!hasSession()) {
    endSession()
    return false
  }

  try {
    const tokens = await requestTokenRefresh()
    accessToken = tokens.accessToken
    return true
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      endSession()
      return false
    }
    throw error
  }
}

/**
 * On start-up: with a session marker, renews the session and asks the backend
 * for the user (the client never decodes the JWT).
 */
export async function restoreSession(): Promise<void> {
  const legacyToken = localStorage.getItem(LEGACY_REFRESH_TOKEN_KEY)
  if (!hasSession() && legacyToken) {
    setState({ status: 'restoring', user: null })
    try {
      const tokens = await requestTokenRefresh(legacyToken)
      accessToken = tokens.accessToken
      localStorage.setItem(SESSION_MARKER_KEY, '1')
      localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY)
      setState({ status: 'authenticated', user: await fetchCurrentUser() })
      return
    } catch (error) {
      if (error instanceof NetworkError || (isApiError(error) && error.status >= 500)) {
        setState({ status: 'unavailable', user: null })
        return
      }
      endSession()
      return
    }
  }
  if (legacyToken) localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY)
  if (!hasSession()) {
    setState({ status: 'anonymous', user: null })
    return
  }

  setState({ status: 'restoring', user: null })
  try {
    if (!(await refreshSession())) return
    setState({ status: 'authenticated', user: await fetchCurrentUser() })
  } catch (error) {
    if (error instanceof NetworkError || (isApiError(error) && error.status >= 500)) {
      setState({ status: 'unavailable', user: null })
      return
    }
    endSession()
  }
}

/** Closes this tab's session when another tab logs out. */
export function syncSessionAcrossTabs(): () => void {
  return onStorageKeyChange(SESSION_MARKER_KEY, (newValue) => {
    if (newValue === null && state.status !== 'anonymous') {
      accessToken = null
      setState({ status: 'anonymous', user: null })
    }
  })
}
