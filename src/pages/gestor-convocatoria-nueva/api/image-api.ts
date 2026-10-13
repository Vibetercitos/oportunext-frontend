import type { ImageKind, Opportunity } from '@/entities/convocatoria'
import { apiRequest } from '@/shared/api'

interface SignedUpload {
  uploadUrl: string
  fields: Record<string, string>
}

/**
 * Images of an opportunity (ADR-017): the backend signs, the browser uploads
 * straight to Cloudinary, and the backend confirms what was uploaded.
 */
export const imageApi = {
  async upload(opportunityId: string, kind: ImageKind, file: File): Promise<Opportunity> {
    const { uploadUrl, fields } = await apiRequest<SignedUpload>(
      `/opportunities/${opportunityId}/images/upload-signature`,
      { method: 'POST', body: { kind } },
    )
    const form = new FormData()
    for (const [key, value] of Object.entries(fields)) form.append(key, value)
    form.append('file', file)
    const response = await fetch(uploadUrl, { method: 'POST', body: form })
    if (!response.ok) throw new Error('UPLOAD_FAILED')
    const { public_id: publicId } = (await response.json()) as { public_id: string }
    return apiRequest<Opportunity>(`/opportunities/${opportunityId}/images`, {
      method: 'POST',
      body: { kind, publicId },
    })
  },
  remove: (opportunityId: string, imageId: string) =>
    apiRequest<Opportunity>(`/opportunities/${opportunityId}/images/${imageId}`, { method: 'DELETE' }),
}
