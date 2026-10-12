import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '@/shared/ui'
import {
  organizationProfileApi,
  uploadToTarget,
  type OrganizationImageType,
} from '../api/organization-profile-api'
import type { OrganizationProfile } from '../model/organization-profile'

export function UploadOrganizationImageCard({
  organizationId,
  onUploaded,
}: {
  organizationId: string
  onUploaded: (profile: OrganizationProfile) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [type, setType] = useState<OrganizationImageType>('logo')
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
      const target = await organizationProfileApi.requestImageUpload(organizationId, type, file)
      await uploadToTarget(file, target)
      const updated =
        type === 'logo'
          ? await organizationProfileApi.confirmLogo(organizationId, target.key)
          : await organizationProfileApi.confirmGalleryImage(organizationId, target.key)
      onUploaded(updated)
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
      <h2 className="font-display text-2xl font-extrabold">Logo y galería</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          ['logo', 'Logo'],
          ['gallery', 'Galería'],
        ].map(([value, label]) => (
          <Button
            key={value}
            variant={type === value ? 'primary' : 'secondary'}
            fullWidth
            onClick={() => setType(value as OrganizationImageType)}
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
