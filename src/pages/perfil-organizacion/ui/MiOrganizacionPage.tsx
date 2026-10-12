import { useEffect, useState } from 'react'
import { useSession } from '@/entities/session'
import { describeError } from '@/shared/api'
import { Alert, Avatar, ImageUploadButton, PageSpinner } from '@/shared/ui'
import { organizationProfileApi, uploadToTarget } from '../api/organization-profile-api'
import type { OrganizationProfile } from '../model/organization-profile'
import { EditOrganizationProfileForm } from './EditOrganizationProfileForm'
import { OrganizationGalleryCard } from './OrganizationGalleryCard'
import { OrganizationPreviewCard } from './OrganizationPreviewCard'

export function MiOrganizacionPage() {
  const { user } = useSession()
  const organizationId = user?.organization?.id ?? null
  const [profile, setProfile] = useState<OrganizationProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [logoError, setLogoError] = useState<string | null>(null)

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

  async function uploadLogo(file: File) {
    const id = organizationId
    if (!id) return
    setLogoError(null)
    try {
      const target = await organizationProfileApi.requestImageUpload(id, 'logo', file)
      await uploadToTarget(file, target)
      setProfile(await organizationProfileApi.confirmLogo(id, target.key))
    } catch {
      setLogoError('No pudimos subir el logo. Inténtalo otra vez.')
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="h-44 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        <div className="-mt-10 grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5 shadow-pop">
              <div className="relative inline-block">
                {profile.logoUrl ? (
                  <img src={profile.logoUrl} alt={profile.name} className="size-16 rounded-full object-cover" />
                ) : (
                  <Avatar name={profile.name} size="lg" />
                )}
                <ImageUploadButton label="Cambiar logo" onSelect={uploadLogo} className="absolute -bottom-1 -right-1 size-7" />
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold">Mi organización</h1>
              <p className="text-muted">{profile.name}{location ? ` · ${location}` : ''}</p>
              {logoError && <p role="alert" className="mt-2 text-sm text-danger-text">{logoError}</p>}
            </div>
            <OrganizationPreviewCard profile={profile} />
          </aside>
          <div className="grid gap-5">
            <EditOrganizationProfileForm profile={profile} onSaved={setProfile} />
            <OrganizationGalleryCard organizationId={organizationId} profile={profile} onUploaded={setProfile} />
          </div>
        </div>
      </section>
    </main>
  )
}
