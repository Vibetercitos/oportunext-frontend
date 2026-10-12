import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Avatar, ImageUploadButton, PageSpinner } from '@/shared/ui'
import { profileApi, uploadToTarget } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'
import { EditProfileForm } from './EditProfileForm'
import { ProfileCompleteness } from './ProfileCompleteness'
import { ProfileGalleryCard } from './ProfileGalleryCard'
import { ProfilePreviewCard } from './ProfilePreviewCard'
import { UploadCvCard } from './UploadCvCard'

export function PerfilPage() {
  const [profile, setProfile] = useState<VolunteerProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    profileApi
      .get()
      .then((loaded) => {
        if (!cancelled) setProfile(loaded)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(describeError(error))
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loadError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Alert tone="error">{loadError}</Alert>
      </main>
    )
  }

  if (!profile) return <PageSpinner label="Cargando tu perfil…" />

  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ')
  const location = [profile.district, profile.department].filter(Boolean).join(', ')

  async function uploadImage(type: 'banner' | 'profile_photo', file: File) {
    setImageError(null)
    try {
      const target = await profileApi.requestImageUpload(type, file)
      await uploadToTarget(file, target)
      setProfile(await profileApi.confirmImage(type, target.key))
    } catch {
      setImageError('No pudimos subir la imagen. Inténtalo otra vez.')
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="relative h-44">
          {profile.bannerPhotoUrl ? (
            <img src={profile.bannerPhotoUrl} alt="Banner de tu perfil" className="h-44 w-full object-cover" />
          ) : (
            <div className="h-44 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
          )}
          <ImageUploadButton
            label="Cambiar banner"
            onSelect={(file) => uploadImage('banner', file)}
            className="absolute right-4 top-4 size-9"
          />
        </div>
        <div className="-mt-10 grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5 shadow-pop">
              <div className="relative inline-block">
                {profile.profilePhotoUrl ? (
                  <img src={profile.profilePhotoUrl} alt={fullName || 'Mi perfil'} className="size-16 rounded-full object-cover" />
                ) : (
                  <Avatar name={fullName || 'Mi perfil'} size="lg" />
                )}
                <ImageUploadButton
                  label="Cambiar foto de perfil"
                  onSelect={(file) => uploadImage('profile_photo', file)}
                  className="absolute -bottom-1 -right-1 size-7"
                />
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold">Mi perfil</h1>
              <p className="text-muted">{fullName || 'Completa tus datos'}{location ? ` · ${location}` : ''}</p>
              {imageError && <p role="alert" className="mt-2 text-sm text-danger-text">{imageError}</p>}
            </div>
            <ProfileCompleteness profile={profile} />
            <ProfilePreviewCard profile={profile} />
          </aside>
          <div className="grid gap-5">
            <EditProfileForm profile={profile} onSaved={setProfile} />
            <ProfileGalleryCard profile={profile} onUploaded={setProfile} />
            <UploadCvCard profile={profile} onUploaded={setProfile} />
          </div>
        </div>
      </section>
    </main>
  )
}
