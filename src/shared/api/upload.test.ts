import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { worker } from '@test/msw/worker'
import { uploadToTarget, type UploadTarget } from './upload'

const STORAGE = 'https://storage.test/upload'
const file = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })

function target(overrides: Partial<UploadTarget>): UploadTarget {
  return { uploadUrl: STORAGE, key: 'k', expiresInSeconds: 60, requiredHeaders: {}, ...overrides }
}

describe('uploadToTarget', () => {
  it('Subida firmada: envía por POST los campos firmados y el archivo', async () => {
    let received: FormData | null = null
    worker.use(
      http.post(STORAGE, async ({ request }) => {
        received = await request.formData()
        return HttpResponse.json({ public_id: 'k' })
      }),
    )

    await uploadToTarget(file, target({ method: 'POST', fields: { public_id: 'k', signature: 'abc' } }))

    expect(received!.get('public_id')).toBe('k')
    expect(received!.get('signature')).toBe('abc')
    expect((received!.get('file') as File).name).toBe('cv.pdf')
  })

  it('URL prefirmada: envía por PUT el archivo con los encabezados requeridos', async () => {
    let contentType: string | null = null
    worker.use(
      http.put(STORAGE, ({ request }) => {
        contentType = request.headers.get('Content-Type')
        return new HttpResponse(null, { status: 200 })
      }),
    )

    await uploadToTarget(file, target({ method: 'PUT', requiredHeaders: { 'Content-Type': 'application/pdf' } }))

    expect(contentType).toBe('application/pdf')
  })

  it('Sin método (backend anterior): usa PUT', async () => {
    let method: string | null = null
    worker.use(
      http.all(STORAGE, ({ request }) => {
        method = request.method
        return new HttpResponse(null, { status: 200 })
      }),
    )

    await uploadToTarget(file, target({}))

    expect(method).toBe('PUT')
  })

  it('Error del almacenamiento: lanza UPLOAD_FAILED', async () => {
    worker.use(http.post(STORAGE, () => new HttpResponse(null, { status: 400 })))

    await expect(uploadToTarget(file, target({ method: 'POST', fields: {} }))).rejects.toThrow('UPLOAD_FAILED')
  })
})
