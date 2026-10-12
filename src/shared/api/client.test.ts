import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { worker } from '@test/msw/worker'
import { API_URL } from '@/shared/config'
import { apiRequest, configureApi } from './client'
import { ApiError, NetworkError } from './errors'

describe('apiRequest', () => {
  let token: string
  const onSessionExpired = vi.fn()
  const refreshSession = vi.fn<() => Promise<boolean>>()

  beforeEach(() => {
    token = 'expired'
    onSessionExpired.mockReset()
    refreshSession.mockReset()
    configureApi({ getAccessToken: () => token, refreshSession, onSessionExpired })
    worker.use(
      http.get(`${API_URL}/private`, ({ request }) =>
        request.headers.get('Authorization') === 'Bearer valid'
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({ statusCode: 401, code: 'UNAUTHENTICATED', message: 'x' }, { status: 401 }),
      ),
    )
  })

  it('Token expirado durante una sesión activa: renueva y completa la petición original', async () => {
    refreshSession.mockImplementation(async () => {
      token = 'valid'
      return true
    })

    await expect(apiRequest('/private')).resolves.toEqual({ ok: true })
    expect(refreshSession).toHaveBeenCalledOnce()
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('Renovación fallida: avisa que la sesión expiró y no reintenta', async () => {
    refreshSession.mockResolvedValue(false)

    await expect(apiRequest('/private')).rejects.toMatchObject({ status: 401 })
    expect(onSessionExpired).toHaveBeenCalledOnce()
  })

  it('reintenta una sola vez: si vuelve a recibir 401, cierra la sesión', async () => {
    refreshSession.mockResolvedValue(true)

    await expect(apiRequest('/private')).rejects.toBeInstanceOf(ApiError)
    expect(refreshSession).toHaveBeenCalledOnce()
    expect(onSessionExpired).toHaveBeenCalledOnce()
  })

  it('un 401 de un endpoint público (auth: false) no dispara la renovación', async () => {
    worker.use(
      http.post(`${API_URL}/auth/login`, () =>
        HttpResponse.json(
          { statusCode: 401, code: 'INVALID_CREDENTIALS', message: 'x' },
          { status: 401 },
        ),
      ),
    )

    await expect(
      apiRequest('/auth/login', { method: 'POST', body: {}, auth: false }),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' })
    expect(refreshSession).not.toHaveBeenCalled()
  })

  it('no envía el access token a los endpoints públicos', async () => {
    let authorization: string | null = 'not-called'
    worker.use(
      http.post(`${API_URL}/auth/refresh`, ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )

    await apiRequest('/auth/refresh', { method: 'POST', body: {}, auth: false })
    expect(authorization).toBeNull()
  })

  it('lee code, fields y Retry-After de los errores del contrato', async () => {
    worker.use(
      http.post(`${API_URL}/auth/forgot-password`, () =>
        HttpResponse.json(
          {
            statusCode: 429,
            code: 'TOO_MANY_REQUESTS',
            message: 'x',
            fields: [{ field: 'email', message: 'm' }],
          },
          { status: 429, headers: { 'Retry-After': '90' } },
        ),
      ),
    )

    const error = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: {},
      auth: false,
    }).catch((e: unknown) => e)

    expect(error).toMatchObject({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      fields: [{ field: 'email', message: 'm' }],
      retryAfterSeconds: 90,
    })
  })

  it('sin conexión con la API lanza NetworkError y no cierra la sesión', async () => {
    worker.use(http.get(`${API_URL}/down`, () => HttpResponse.error()))

    await expect(apiRequest('/down')).rejects.toBeInstanceOf(NetworkError)
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('devuelve undefined en las respuestas sin cuerpo (204)', async () => {
    worker.use(
      http.post(`${API_URL}/auth/logout`, () => new HttpResponse(null, { status: 204 })),
    )

    await expect(
      apiRequest('/auth/logout', { method: 'POST', body: {}, auth: false }),
    ).resolves.toBeUndefined()
  })
})
