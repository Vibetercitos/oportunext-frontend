/**
 * Where and how the browser uploads a file straight to storage, as the backend
 * signs it: `PUT` of the raw file with `requiredHeaders` (presigned S3 URL), or
 * `POST` of a multipart form with the signed `fields` plus `file` (Cloudinary).
 * The `key` to confirm afterwards is fixed by the backend beforehand.
 */
export interface UploadTarget {
  /** Absent in older backends, which only issue presigned `PUT` URLs. */
  method?: 'PUT' | 'POST'
  uploadUrl: string
  key: string
  expiresInSeconds: number
  requiredHeaders: Record<string, string>
  fields?: Record<string, string>
}

export async function uploadToTarget(file: File, target: UploadTarget): Promise<void> {
  const response =
    target.method === 'POST'
      ? await fetch(target.uploadUrl, { method: 'POST', body: signedForm(file, target.fields ?? {}) })
      : await fetch(target.uploadUrl, { method: 'PUT', headers: target.requiredHeaders, body: file })
  if (!response.ok) throw new Error('UPLOAD_FAILED')
}

function signedForm(file: File, fields: Record<string, string>): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.append(key, value)
  form.append('file', file)
  return form
}
