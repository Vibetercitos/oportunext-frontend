import { useEffect, useState } from 'react'
import { generatePath, Link, useParams } from 'react-router'
import { CATEGORY_META, CATEGORY_VALUES, categoryOf, type CategoryValue } from '@/entities/categoria'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Avatar, Badge, PageSpinner } from '@/shared/ui'
import { organizationProfileApi } from '../api/organization-profile-api'
import type { OrganizationProfile } from '../model/organization-profile'

/** `area` of an opportunity is its category value (`education`…). */
const opportunityArea = (area: string) =>
  (CATEGORY_VALUES as readonly string[]).includes(area)
    ? CATEGORY_META[categoryOf(area as CategoryValue)].label
    : area

export function OrganizacionPage() {
  const { id } = useParams()
  const [profile, setProfile] = useState<OrganizationProfile | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    organizationProfileApi
      .get(id)
      .then((loaded) => {
        if (!cancelled) setProfile(loaded)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(describeError(error))
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loadError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Alert tone="error">{loadError}</Alert>
      </main>
    )
  }

  if (!profile) return <PageSpinner label="Cargando la organización…" />

  const location = [profile.district, profile.department].filter(Boolean).join(', ')

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="h-44 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        <div className="-mt-10 grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5 shadow-pop">
              {profile.logoUrl ? (
                <img src={profile.logoUrl} alt={profile.name} className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <Avatar name={profile.name} size="lg" />
              )}
              <h1 className="mt-4 font-display text-3xl font-extrabold">{profile.name}</h1>
              {profile.causes.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.causes.map((cause) => (
                    <Badge key={cause} tone="info">{CATEGORY_META[categoryOf(cause)].label}</Badge>
                  ))}
                </div>
              )}
              {location && <p className="mt-2 text-muted">{location}</p>}
            </div>
            {profile.socialLinks.length > 0 && (
              <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
                <p className="text-sm font-semibold text-muted">Redes sociales</p>
                <ul className="mt-2 space-y-1">
                  {profile.socialLinks.map((link) => (
                    <li key={link}>
                      <a href={link} target="_blank" rel="noreferrer" className="text-sm text-brand-deep hover:underline">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
          <div className="grid gap-5">
            {profile.description && (
              <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
                <h2 className="font-display text-2xl font-extrabold">Sobre la organización</h2>
                <p className="mt-3 leading-7 text-muted">{profile.description}</p>
              </section>
            )}

            {profile.galleryUrls.length > 0 && (
              <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
                <h2 className="font-display text-2xl font-extrabold">Galería</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {profile.galleryUrls.map((url) => (
                    <img key={url} src={url} alt="" className="aspect-square w-full rounded-lg object-cover" />
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
              <h2 className="font-display text-2xl font-extrabold">Convocatorias publicadas</h2>
              {profile.publishedOpportunities.length === 0 ? (
                <p className="mt-3 text-muted">Esta organización no tiene convocatorias publicadas por ahora.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {profile.publishedOpportunities.map((opportunity) => (
                    <li key={opportunity.id} className="rounded-lg border border-line p-3">
                      <Link
                        to={generatePath(ROUTES.opportunityDetail, { id: opportunity.id })}
                        className="font-semibold hover:underline"
                      >
                        {opportunity.title}
                      </Link>
                      <p className="text-sm text-muted">{opportunityArea(opportunity.area)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  )
}
