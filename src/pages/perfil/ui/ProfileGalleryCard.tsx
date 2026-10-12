import { useState } from 'react'
import { ImageUploadButton } from '@/shared/ui'
import { profileApi, uploadToTarget } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'

export function ProfileGalleryCard({
  profile,
  onUploaded,
}: {
  profile: VolunteerProfile
  onUploaded: (profile: VolunteerProfile) => void
}) {
  const [status, setStatus] = useState<'idle' | 'uploading' | 'error'>('idle')
  const [message, setMessage] = useState<string | null>(null)

  async function upload(file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatus('error')
      setMessage('La imagen debe ser JPG, PNG o WebP.')
      return
    }
    setStatus('uploading')
    setMessage(null)
    try {
      const target = await profileApi.requestImageUpload('gallery', file)
      await uploadToTarget(file, target)
      onUploaded(await profileApi.confirmImage('gallery', target.key))
      setStatus('idle')
    } catch {
      setStatus('error')
      setMessage('No pudimos subir la imagen. Inténtalo otra vez.')
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
      <h2 className="font-display text-2xl font-extrabold">Galería</h2>
      <p className="mt-1 text-sm text-muted">Fotos de tu trabajo voluntario.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {profile.galleryPhotoUrls.map((url) => (
          <img key={url} src={url} alt="Foto de la galería" className="size-20 rounded-lg object-cover" />
        ))}
        <div className="relative flex size-20 items-center justify-center rounded-lg border border-dashed border-line bg-paper">
          <ImageUploadButton label="Agregar foto a la galería" onSelect={upload} className="size-9" />
        </div>
      </div>
      {status === 'uploading' && <p role="status" className="mt-3 text-sm text-muted">Subiendo…</p>}
      {message && (
        <p role="alert" className="mt-3 text-sm text-danger-text">
          {message}
        </p>
      )}
    </section>
  )
}
