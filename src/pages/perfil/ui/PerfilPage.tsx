import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Avatar, PageSpinner } from '@/shared/ui'
import { profileApi } from '../api/profile-api'
import type { VolunteerProfile } from '../model/profile'
import { EditProfileForm } from './EditProfileForm'
import { ProfileCompleteness } from './ProfileCompleteness'
import { UploadCvCard } from './UploadCvCard'
import { UploadProfileImageCard } from './UploadProfileImageCard'

export function PerfilPage() {
  const [profile, setProfile] = useState<VolunteerProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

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

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="h-44 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        <div className="-mt-10 grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5 shadow-pop">
              <Avatar name={fullName || 'Mi perfil'} size="lg" />
              <h1 className="mt-4 font-display text-3xl font-extrabold">Mi perfil</h1>
              <p className="text-muted">{fullName || 'Completa tus datos'}{location ? ` · ${location}` : ''}</p>
            </div>
            <ProfileCompleteness profile={profile} />
          </aside>
          <div className="grid gap-5">
            <EditProfileForm profile={profile} onSaved={setProfile} />
            <UploadCvCard profile={profile} onUploaded={setProfile} />
            <UploadProfileImageCard onUploaded={setProfile} />
          </div>
        </div>
      </section>
    </main>
  )
}
