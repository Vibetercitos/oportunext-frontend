import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useSession } from '@/entities/session'
import { onboardingDestination } from '@/features/onboarding'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Button, PageSpinner } from '@/shared/ui'
import { organizationProfileApi, uploadToTarget } from '../api/organization-profile-api'
import type { OrganizationProfile } from '../model/organization-profile'
import { EditOrganizationProfileForm, ORGANIZATION_FORM_ID } from './EditOrganizationProfileForm'
import { OrganizationGalleryCard } from './OrganizationGalleryCard'
import { OrganizationPreviewCard } from './OrganizationPreviewCard'

export function MiOrganizacionPage() {
  const { state } = useLocation()
  const { user } = useSession()
  const organizationId = user?.organization?.id ?? null
  const [profile, setProfile] = useState<OrganizationProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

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
      <main className="mx-auto max-w-6xl px-5 py-10">
        <Alert tone="error">No encontramos una organización asociada a tu cuenta.</Alert>
      </main>
    )
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <Alert tone="error">{loadError}</Alert>
      </main>
    )
  }

  if (!profile) return <PageSpinner label="Cargando tu organización…" />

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
    <main className="mx-auto max-w-6xl px-5 py-10">
      {onboardingDestination(state) === 'organization' && (
        <Link to={ROUTES.myOpportunities} state={{ onboarding: 'organization' }} className="focus-ring mb-4 inline-block text-sm font-semibold text-brand-deep underline">Volver a primeros pasos</Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Perfil de la organización</h1>
          <p className="mt-1.5 text-muted">Esto es lo que ven los voluntarios cuando abren una convocatoria tuya.</p>
        </div>
        <Button type="submit" form={ORGANIZATION_FORM_ID} fullWidth={false} loading={saveStatus === 'saving'} loadingText="Guardando…">
          Guardar cambios
        </Button>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-5">
          <EditOrganizationProfileForm
            profile={profile}
            onSaved={setProfile}
            onStatusChange={setSaveStatus}
            onUploadLogo={uploadLogo}
            logoError={logoError}
          />
          <OrganizationGalleryCard organizationId={organizationId} profile={profile} onUploaded={setProfile} />
        </div>
        <aside className="self-start">
          <OrganizationPreviewCard profile={profile} />
        </aside>
      </div>
    </main>
  )
}
