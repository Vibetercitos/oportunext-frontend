import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Button, PageSpinner } from '@/shared/ui'
import { profileApi, uploadToTarget } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'
import { EditProfileForm, PROFILE_FORM_ID } from './EditProfileForm'
import { ProfileCompleteness } from './ProfileCompleteness'
import { ProfilePreviewCard } from './ProfilePreviewCard'
import { UploadCvCard } from './UploadCvCard'

export function PerfilPage() {
  const [profile, setProfile] = useState<VolunteerProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [photoError, setPhotoError] = useState<string | null>(null)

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
        <Alert tone="error">{loadError}</Alert>
      </main>
    )
  }

  if (!profile) return <PageSpinner label="Cargando tu perfil…" />

  async function uploadProfilePhoto(file: File) {
    setPhotoError(null)
    try {
      const target = await profileApi.requestImageUpload('profile_photo', file)
      await uploadToTarget(file, target)
      setProfile(await profileApi.confirmImage('profile_photo', target.key))
    } catch {
      setPhotoError('No pudimos subir la foto. Inténtalo otra vez.')
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="font-display text-5xl font-extrabold tracking-tight">Mi perfil</h1>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-5">
          <EditProfileForm profile={profile} onSaved={setProfile} onStatusChange={setSaveStatus} />
          <UploadCvCard profile={profile} onUploaded={setProfile} />
        </div>
        <div className="grid gap-4 self-start">
          <ProfileCompleteness profile={profile} />
          <ProfilePreviewCard profile={profile} onUploadPhoto={uploadProfilePhoto} />
          {photoError && <p role="alert" className="text-sm text-danger-text">{photoError}</p>}
          <Button type="submit" form={PROFILE_FORM_ID} loading={saveStatus === 'saving'} loadingText="Guardando…">
            Guardar cambios
          </Button>
        </div>
      </div>
    </main>
  )
}
