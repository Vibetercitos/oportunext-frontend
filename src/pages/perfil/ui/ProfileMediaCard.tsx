import { ImageUploadButton } from '@/shared/ui'
import type { VolunteerProfile } from '../model/profile'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function ProfileMediaCard({
  profile,
  onUploadBanner,
  onUploadPhoto,
  onUploadGalleryImage,
}: {
  profile: VolunteerProfile
  onUploadBanner: (file: File) => void
  onUploadPhoto: (file: File) => void
  onUploadGalleryImage: (file: File) => void
}) {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Mi perfil'

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="relative h-36">
        {profile.bannerPhotoUrl ? (
          <img src={profile.bannerPhotoUrl} alt="Banner de tu perfil" className="h-36 w-full object-cover" />
        ) : (
          <div className="h-36 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        )}
        <ImageUploadButton label="Cambiar banner" onSelect={onUploadBanner} className="absolute right-3 top-3 size-9" />
      </div>
      <div className="px-6 pb-6">
        <div className="relative -mt-10 inline-block">
          {profile.profilePhotoUrl ? (
            <img
              src={profile.profilePhotoUrl}
              alt={fullName}
              className="size-20 rounded-full border-4 border-surface object-cover"
            />
          ) : (
            <span className="flex size-20 items-center justify-center rounded-full border-4 border-surface bg-brand-soft font-display text-xl font-bold text-brand-deep">
              {initials(fullName)}
            </span>
          )}
          <ImageUploadButton label="Cambiar foto de perfil" onSelect={onUploadPhoto} className="absolute -bottom-1 -right-1 size-8" />
        </div>

        <p className="mt-4 text-sm font-semibold text-ink">Galería</p>
        <p className="text-sm text-muted">Fotos de tus proyectos, voluntariados y logros.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {profile.galleryPhotoUrls.map((url) => (
            <img key={url} src={url} alt="Foto de la galería" className="size-20 rounded-lg object-cover" />
          ))}
          <div className="relative flex size-20 items-center justify-center rounded-lg border-[1.5px] border-dashed border-line bg-paper">
            <ImageUploadButton label="Agregar foto a la galería" onSelect={onUploadGalleryImage} variant="ghost" className="size-9" />
          </div>
        </div>
      </div>
    </section>
  )
}
