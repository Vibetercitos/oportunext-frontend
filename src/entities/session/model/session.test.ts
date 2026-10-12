import { beforeEach, describe, expect, it } from 'vitest'
import {
  createIdentityBackend,
  type IdentityBackend,
  responses,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { configureApi } from '@/shared/api'
import {
  endSession,
  getAccessToken,
  getRefreshToken,
  getSessionState,
  refreshSession,
  REFRESH_TOKEN_KEY,
  restoreSession,
  startSession,
  syncSessionAcrossTabs,
} from './session'

let backend: IdentityBackend

beforeEach(() => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  endSession()
})

function loggedInVolunteer() {
  const session = backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
  startSession(session)
  return session
}

describe('Sesión', () => {
  it('guarda el access token en memoria y el refresh token en localStorage', () => {
    const session = loggedInVolunteer()

    expect(getAccessToken()).toBe(session.accessToken)
    expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBe(session.refreshToken)
    expect(getSessionState()).toEqual({ status: 'authenticated', user: session.user })
  })

  it('todo se limpia al cerrar sesión', () => {
    loggedInVolunteer()

    endSession()

    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(getSessionState()).toEqual({ status: 'anonymous', user: null })
  })

  it('reemplaza el refresh token en cada renovación', async () => {
    const session = loggedInVolunteer()

    await expect(refreshSession()).resolves.toBe(true)

    expect(getRefreshToken()).not.toBe(session.refreshToken)
    expect(backend.isRefreshTokenActive(getRefreshToken()!)).toBe(true)
    expect(getAccessToken()).not.toBe(session.accessToken)
  })

  it('las peticiones de una pestaña comparten una sola renovación', async () => {
    loggedInVolunteer()

    await Promise.all([refreshSession(), refreshSession(), refreshSession()])

    expect(backend.requestsTo('/auth/refresh')).toHaveLength(1)
  })

  it('Dos pestañas con el token expirado: la segunda renueva con el token que dejó la primera', async () => {
    const session = loggedInVolunteer()
    // The other tab holds the lock and rotates the token meanwhile.
    const otherTab = navigator.locks.request('oportunext-session-refresh', async () => {
      const rotated = backend.sessionFor(backend.addUser({ email: 'x@correo.com' }))
      localStorage.setItem(REFRESH_TOKEN_KEY, rotated.refreshToken)
    })

    const renewed = refreshSession()
    await otherTab

    await expect(renewed).resolves.toBe(true)
    const used = backend.requestsTo('/auth/refresh').map((r) => (r.body as { refreshToken: string }).refreshToken)
    expect(used).not.toContain(session.refreshToken)
    expect(getSessionState().status).toBe('authenticated')
  })

  it('Renovación fallida: cierra la sesión local', async () => {
    loggedInVolunteer()
    backend.revokeRefreshTokens()

    await expect(refreshSession()).resolves.toBe(false)

    expect(getSessionState().status).toBe('anonymous')
    expect(getRefreshToken()).toBeNull()
  })

  it('sin conexión con la API no cierra la sesión', async () => {
    loggedInVolunteer()
    backend.failNext('POST', '/auth/refresh', responses.networkError)

    await expect(refreshSession()).rejects.toThrow()

    expect(getRefreshToken()).not.toBeNull()
    expect(getSessionState().status).toBe('authenticated')
  })

  it('Cerrar sesión en una pestaña: las demás también cierran la sesión', () => {
    loggedInVolunteer()
    const stop = syncSessionAcrossTabs()

    localStorage.removeItem(REFRESH_TOKEN_KEY)
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: REFRESH_TOKEN_KEY,
        newValue: null,
        storageArea: localStorage,
      }),
    )
    stop()

    expect(getSessionState()).toEqual({ status: 'anonymous', user: null })
    expect(getAccessToken()).toBeNull()
  })
})

describe('restoreSession', () => {
  it('Recarga con sesión vigente: restaura el usuario sin pedir credenciales', async () => {
    const session = backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken)

    await restoreSession()

    expect(getSessionState()).toEqual({ status: 'authenticated', user: session.user })
  })

  it('Recarga con sesión vencida: queda sin sesión', async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, 'revocado')

    await restoreSession()

    expect(getSessionState().status).toBe('anonymous')
    expect(getRefreshToken()).toBeNull()
  })

  it('sin refresh token no llama a la API', async () => {
    await restoreSession()

    expect(getSessionState().status).toBe('anonymous')
    expect(backend.requests).toHaveLength(0)
  })

  it('con la API caída queda "unavailable" y conserva el refresh token', async () => {
    const session = backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken)
    backend.failNext('POST', '/auth/refresh', responses.networkError)

    await restoreSession()

    expect(getSessionState().status).toBe('unavailable')
    expect(getRefreshToken()).toBe(session.refreshToken)
  })
})
