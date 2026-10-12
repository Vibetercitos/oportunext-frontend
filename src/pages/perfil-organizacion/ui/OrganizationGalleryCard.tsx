import { useState } from 'react'
import { ImageUploadButton } from '@/shared/ui'
import { organizationProfileApi, uploadToTarget } from '../api/organization-profile-api'
import type { OrganizationProfile } from '../model/organization-profile'

export function OrganizationGalleryCard({
  organizationId,
  profile,
  onUploaded,
}: {
  organizationId: string
  profile: OrganizationProfile
  onUploaded: (profile: OrganizationProfile) => void
}) {
  const [message, setMessage] = useState<string | null>(null)

  async function upload(file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('La imagen debe ser JPG, PNG o WebP.')
      return
    }
    setMessage(null)
    try {
      const target = await organizationProfileApi.requestImageUpload(organizationId, 'gallery', file)
      await uploadToTarget(file, target)
      onUploaded(await organizationProfileApi.confirmGalleryImage(organizationId, target.key))
    } catch {
      setMessage('No pudimos subir la imagen. Inténtalo otra vez.')
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-7">
      <h2 className="font-display text-xl font-bold">Galería</h2>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {profile.galleryUrls.map((url) => (
          <img key={url} src={url} alt="Foto de la galería" className="aspect-square w-full rounded-xl object-cover" />
        ))}
        <div className="relative flex aspect-square w-full items-center justify-center rounded-xl border-[1.5px] border-dashed border-line bg-paper">
          <ImageUploadButton label="Agregar foto a la galería" onSelect={upload} variant="ghost" className="size-10" />
        </div>
      </div>
      {message && (
        <p role="alert" className="mt-3 text-sm text-danger-text">
          {message}
        </p>
      )}
    </section>
  )
}
