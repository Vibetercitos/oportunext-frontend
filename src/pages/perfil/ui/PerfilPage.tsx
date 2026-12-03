import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { onboardingDestination } from '@/features/onboarding'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Button, PageSpinner } from '@/shared/ui'
import { profileApi, uploadToTarget, type ProfileImageType } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'
import { EditProfileForm, PROFILE_FORM_ID } from './EditProfileForm'
import { ProfileCompleteness } from './ProfileCompleteness'
import { ProfileMediaCard } from './ProfileMediaCard'
import { ProfilePreviewCard } from './ProfilePreviewCard'
import { ProfileReadView } from './ProfileReadView'
import { UploadCvCard } from './UploadCvCard'

export function PerfilPage() {
  const { state } = useLocation()
  const guideLink = onboardingDestination(state) === 'profile' && (
    <Link to={ROUTES.search} state={{ onboarding: 'profile' }} className="focus-ring mb-4 inline-block text-sm font-semibold text-brand-deep underline">Volver a primeros pasos</Link>
  )
  const [profile, setProfile] = useState<VolunteerProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [mode, setMode] = useState<'ver' | 'editar'>('ver')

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
      <main className="mx-auto max-w-6xl px-5 py-10">
        {guideLink}
        <Alert tone="error">{loadError}</Alert>
      </main>
    )
  }

  if (!profile) return <PageSpinner label="Cargando tu perfil…" />

  async function uploadImage(type: ProfileImageType, file: File) {
    setMediaError(null)
    try {
      const target = await profileApi.requestImageUpload(type, file)
      await uploadToTarget(file, target)
      setProfile(await profileApi.confirmImage(type, target.key))
    } catch {
      setMediaError('No pudimos subir la imagen. Inténtalo otra vez.')
    }
  }

  if (mode === 'ver') {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        {guideLink}
        <ProfileReadView profile={profile} onEdit={() => setMode('editar')} />
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      {guideLink}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Editar mi perfil</h1>
        <button type="button" onClick={() => setMode('ver')} className="focus-ring text-sm font-semibold text-muted hover:text-ink">
          ← Ver mi perfil
        </button>
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-5">
          <ProfileMediaCard
            profile={profile}
            onUploadBanner={(file) => uploadImage('banner', file)}
            onUploadPhoto={(file) => uploadImage('profile_photo', file)}
            onUploadGalleryImage={(file) => uploadImage('gallery', file)}
          />
          {mediaError && <p role="alert" className="text-sm text-danger-text">{mediaError}</p>}
          <EditProfileForm profile={profile} onSaved={setProfile} onStatusChange={setSaveStatus} />
          <UploadCvCard profile={profile} onUploaded={setProfile} />
        </div>
        <div className="grid gap-4 self-start">
          <ProfileCompleteness profile={profile} />
          <ProfilePreviewCard profile={profile} />
          <Button type="submit" form={PROFILE_FORM_ID} loading={saveStatus === 'saving'} loadingText="Guardando…">
            Guardar cambios
          </Button>
        </div>
      </div>
    </main>
  )
}
