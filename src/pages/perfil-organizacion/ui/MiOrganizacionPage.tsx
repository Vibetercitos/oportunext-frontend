import { useEffect, useState } from 'react'
import { useSession } from '@/entities/session'
import { describeError } from '@/shared/api'
import { Alert, Avatar, PageSpinner } from '@/shared/ui'
import { organizationProfileApi } from '../api/organization-profile-api'
import type { OrganizationProfile } from '../model/organization-profile'
import { EditOrganizationProfileForm } from './EditOrganizationProfileForm'
import { UploadOrganizationImageCard } from './UploadOrganizationImageCard'

export function MiOrganizacionPage() {
  const { user } = useSession()
  const organizationId = user?.organization?.id ?? null
  const [profile, setProfile] = useState<OrganizationProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!organizationId) return
    let cancelled = false
    organizationProfileApi
      .get(organizationId)
      .then((loaded) => {
        if (!cancelled) setProfile(loaded)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(describeError(error))
      })
    return () => {
      cancelled = true
    }
  }, [organizationId])

  if (!organizationId) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Alert tone="error">No encontramos una organización asociada a tu cuenta.</Alert>
      </main>
    )
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Alert tone="error">{loadError}</Alert>
      </main>
    )
  }

  if (!profile) return <PageSpinner label="Cargando tu organización…" />

  const location = [profile.district, profile.department].filter(Boolean).join(', ')

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="h-44 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        <div className="-mt-10 grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5 shadow-pop">
              <Avatar name={profile.name} size="lg" />
              <h1 className="mt-4 font-display text-3xl font-extrabold">Mi organización</h1>
              <p className="text-muted">{profile.name}{location ? ` · ${location}` : ''}</p>
            </div>
          </aside>
          <div className="grid gap-5">
            <EditOrganizationProfileForm profile={profile} onSaved={setProfile} />
            <UploadOrganizationImageCard organizationId={organizationId} onUploaded={setProfile} />
          </div>
        </div>
      </section>
    </main>
  )
}
