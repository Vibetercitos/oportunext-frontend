import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '@/shared/ui'
import { profileApi, uploadToTarget } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'

export function UploadCvCard({
  profile,
  onUploaded,
}: {
  profile: VolunteerProfile
  onUploaded: (profile: VolunteerProfile) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState<string | null>(null)

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.type !== 'application/pdf') {
      setStatus('error')
      setMessage('El CV debe ser un archivo PDF.')
      return
    }

    setStatus('uploading')
    setMessage(null)
    try {
      const target = await profileApi.requestCvUpload(file)
      await uploadToTarget(file, target)
      onUploaded(await profileApi.confirmCv(target.key))
      setStatus('success')
      setMessage('CV actualizado.')
    } catch {
      setStatus('error')
      setMessage('No pudimos subir el CV. Inténtalo otra vez.')
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">CV</p>
          <h2 className="font-display text-2xl font-extrabold">
            {profile.hasCv ? 'CV vigente cargado' : 'Sube tu CV'}
          </h2>
          <p className="mt-1 text-sm text-muted">PDF, máximo 5 MB.</p>
        </div>
        <Button
          variant="outline"
          fullWidth={false}
          loading={status === 'uploading'}
          loadingText="Subiendo…"
          onClick={() => inputRef.current?.click()}
        >
          {profile.hasCv ? 'Reemplazar' : 'Subir PDF'}
        </Button>
      </div>
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="application/pdf"
        aria-label="Subir CV"
        onChange={selectFile}
      />
      {message && (
        <p role={status === 'error' ? 'alert' : 'status'} className={`mt-3 text-sm ${status === 'error' ? 'text-danger-text' : 'text-success-text'}`}>
          {message}
        </p>
      )}
    </section>
  )
}
