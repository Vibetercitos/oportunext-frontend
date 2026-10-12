import type { ApiErrorBody, FieldError } from './contract'

/** Error answered by the API, with the contract's stable code. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: FieldError[]
  /** Seconds to wait, from the Retry-After header of a 429. */
  readonly retryAfterSeconds: number | null

  constructor(body: ApiErrorBody, retryAfterSeconds: number | null = null) {
    super(body.message)
    this.name = 'ApiError'
    this.status = body.statusCode
    this.code = body.code
    this.fields = body.fields ?? []
    this.retryAfterSeconds = retryAfterSeconds
  }
}

/** The API could not be reached (network down or service unavailable). */
export class NetworkError extends Error {
  constructor() {
    super('The service is not available')
    this.name = 'NetworkError'
  }
}

export function isApiError(error: unknown, code?: string): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code)
}

/** Generic message for errors a form has no specific text for. */
export function describeError(error: unknown): string {
  if (error instanceof NetworkError || (error instanceof ApiError && error.status >= 500)) {
    return 'El servicio no está disponible en este momento. Intenta de nuevo en unos minutos.'
  }
  if (isApiError(error, 'TOO_MANY_REQUESTS')) {
    const minutes = Math.max(1, Math.ceil((error.retryAfterSeconds ?? 60) / 60))
    return `Hubo demasiados intentos. Intenta de nuevo en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`
  }
  return 'No pudimos completar la operación. Intenta de nuevo.'
}
