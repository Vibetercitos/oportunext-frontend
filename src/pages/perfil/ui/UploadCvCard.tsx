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
    <section className="rounded-xl border border-line bg-surface p-7">
      <h2 className="font-display text-xl font-bold">Tu CV</h2>
      <div className="mt-4 flex items-center gap-4 rounded-xl border-[1.5px] border-dashed border-line bg-paper px-5 py-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{profile.hasCv ? 'CV cargado' : 'Aún no subes tu CV'}</p>
          <p className="text-sm text-muted">
            {profile.hasCv ? 'PDF · solo lo ven las organizaciones a las que postulas' : 'PDF, máximo 5 MB.'}
          </p>
        </div>
        <Button
          variant="secondary"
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
