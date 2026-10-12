import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '@/shared/ui'
import { profileApi, uploadToTarget, type ProfileImageType } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'

export function UploadProfileImageCard({
  onUploaded,
}: {
  onUploaded: (profile: VolunteerProfile) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [type, setType] = useState<ProfileImageType>('profile_photo')
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState<string | null>(null)

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatus('error')
      setMessage('La imagen debe ser JPG, PNG o WebP.')
      return
    }

    setStatus('uploading')
    setMessage(null)
    try {
      const target = await profileApi.requestImageUpload(type, file)
      await uploadToTarget(file, target)
      onUploaded(await profileApi.confirmImage(type, target.key))
      setStatus('success')
      setMessage('Imagen actualizada.')
    } catch {
      setStatus('error')
      setMessage('No pudimos subir la imagen. Inténtalo otra vez.')
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
      <p className="text-sm font-semibold text-muted">Imágenes</p>
      <h2 className="font-display text-2xl font-extrabold">Fotos del perfil</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ['profile_photo', 'Foto de perfil'],
          ['banner', 'Banner'],
          ['gallery', 'Galería'],
        ].map(([value, label]) => (
          <Button
            key={value}
            variant={type === value ? 'primary' : 'secondary'}
            fullWidth
            onClick={() => setType(value as ProfileImageType)}
          >
            {label}
          </Button>
        ))}
      </div>
      <Button
        className="mt-4"
        variant="outline"
        loading={status === 'uploading'}
        loadingText="Subiendo…"
        onClick={() => inputRef.current?.click()}
      >
        Subir imagen
      </Button>
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="Subir imagen"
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
