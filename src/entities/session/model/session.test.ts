import { beforeEach, describe, expect, it } from 'vitest'
import { createIdentityBackend, type IdentityBackend, responses } from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { configureApi } from '@/shared/api'
import {
  endSession, getAccessToken, hasSession, getSessionState, refreshSession,
  SESSION_MARKER_KEY, restoreSession, startSession, syncSessionAcrossTabs,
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

describe('Sesión con cookie HttpOnly', () => {
  it('guarda el access token en memoria y solo un marcador en localStorage', () => {
    const session = loggedInVolunteer()
    expect(getAccessToken()).toBe(session.accessToken)
    expect(localStorage.getItem(SESSION_MARKER_KEY)).toBe('1')
    expect(localStorage.getItem('oportunext.refreshToken')).toBeNull()
    expect(getSessionState()).toEqual({ status: 'authenticated', user: session.user })
  })

  it('limpia el acceso y el marcador al cerrar sesión', () => {
    loggedInVolunteer()
    endSession()
    expect(getAccessToken()).toBeNull()
    expect(hasSession()).toBe(false)
    expect(getSessionState()).toEqual({ status: 'anonymous', user: null })
  })

  it('renueva usando cookie y nunca envía el refresh token en el cuerpo', async () => {
    const session = loggedInVolunteer()
    await expect(refreshSession()).resolves.toBe(true)
    expect(backend.serverRefreshToken()).not.toBe(session.refreshToken)
    expect(getAccessToken()).not.toBe(session.accessToken)
    expect(backend.requestsTo('/auth/refresh')).toMatchObject([
      { body: {}, cookieMode: true, credentials: 'include' },
    ])
  })

  it('las peticiones de una pestaña comparten una sola renovación', async () => {
    loggedInVolunteer()
    await Promise.all([refreshSession(), refreshSession(), refreshSession()])
    expect(backend.requestsTo('/auth/refresh')).toHaveLength(1)
  })

  it('dos pestañas renuevan con la cookie más reciente bajo un lock', async () => {
    const session = loggedInVolunteer()
    const otherTab = navigator.locks.request('oportunext-session-refresh', async () => {
      backend.sessionFor(backend.addUser({ email: 'x@correo.com' }))
    })
    const renewed = refreshSession()
    await otherTab
    await expect(renewed).resolves.toBe(true)
    expect(backend.requestsTo('/auth/refresh')[0].body).toEqual({})
    expect(backend.serverRefreshToken()).not.toBe(session.refreshToken)
  })

  it('una cookie revocada cierra la sesión local', async () => {
    loggedInVolunteer()
    backend.revokeRefreshTokens()
    await expect(refreshSession()).resolves.toBe(false)
    expect(getSessionState().status).toBe('anonymous')
    expect(hasSession()).toBe(false)
  })

  it('sin conexión con la API conserva el marcador', async () => {
    loggedInVolunteer()
    backend.failNext('POST', '/auth/refresh', responses.networkError)
    await expect(refreshSession()).rejects.toThrow()
    expect(hasSession()).toBe(true)
    expect(getSessionState().status).toBe('authenticated')
  })

  it('el cierre de sesión de otra pestaña limpia el access token', () => {
    loggedInVolunteer()
    const stop = syncSessionAcrossTabs()
    localStorage.removeItem(SESSION_MARKER_KEY)
    window.dispatchEvent(new StorageEvent('storage', {
      key: SESSION_MARKER_KEY, newValue: null, storageArea: localStorage,
    }))
    stop()
    expect(getSessionState()).toEqual({ status: 'anonymous', user: null })
    expect(getAccessToken()).toBeNull()
  })
})

describe('restoreSession', () => {
  it('recarga con cookie vigente: restaura el usuario', async () => {
    const session = backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
    localStorage.setItem(SESSION_MARKER_KEY, '1')
    await restoreSession()
    expect(getSessionState()).toEqual({ status: 'authenticated', user: session.user })
  })

  it('recarga con cookie vencida: queda sin sesión', async () => {
    backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
    backend.revokeRefreshTokens()
    localStorage.setItem(SESSION_MARKER_KEY, '1')
    await restoreSession()
    expect(getSessionState().status).toBe('anonymous')
    expect(hasSession()).toBe(false)
  })

  it('sin marcador no llama a la API', async () => {
    await restoreSession()
    expect(getSessionState().status).toBe('anonymous')
    expect(backend.requests).toHaveLength(0)
  })

  it('migra una sesión antigua a cookie y borra el token de localStorage', async () => {
    const session = backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
    backend.clearServerCookie()
    localStorage.setItem('oportunext.refreshToken', session.refreshToken)
    await restoreSession()
    expect(getSessionState().status).toBe('authenticated')
    expect(hasSession()).toBe(true)
    expect(localStorage.getItem('oportunext.refreshToken')).toBeNull()
    expect(backend.requestsTo('/auth/refresh')[0].body).toEqual({ refreshToken: session.refreshToken })
  })

  it('con la API caída queda unavailable y conserva el marcador', async () => {
    backend.sessionFor(backend.addUser({ email: 'ana@correo.com' }))
    localStorage.setItem(SESSION_MARKER_KEY, '1')
    backend.failNext('POST', '/auth/refresh', responses.networkError)
    await restoreSession()
    expect(getSessionState().status).toBe('unavailable')
    expect(hasSession()).toBe(true)
  })
})
