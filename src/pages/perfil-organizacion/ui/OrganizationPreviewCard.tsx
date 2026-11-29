import { Avatar } from '@/shared/ui'
import { CATEGORY_META, categoryOf } from '@/entities/categoria'
import type { OrganizationProfile } from '../model/organization-profile'

/** Mirrors the "Página pública" preview from the UI design: a mini version of what /organizations/:id shows. */
export function OrganizationPreviewCard({ profile }: { profile: OrganizationProfile }) {
  const location = [profile.district, profile.department].filter(Boolean).join(', ')
  const opportunityCount = profile.publishedOpportunities.length

  return (
    <section className="overflow-hidden rounded-xl border border-line shadow-pop">
      <p className="flex items-center gap-2 px-1 pt-1 text-xs font-bold text-muted">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        PÁGINA PÚBLICA
      </p>
      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="h-20 bg-gradient-to-br from-cat-educacion-soft to-brand-soft" />
        <div className="-mt-8 px-5 pb-5">
          {profile.logoUrl ? (
            <img src={profile.logoUrl} alt={profile.name} className="size-14 rounded-xl border-4 border-surface object-cover" />
          ) : (
            <Avatar name={profile.name} size="md" className="border-4 border-surface" />
          )}
          <h3 className="mt-3 font-display text-lg font-extrabold">{profile.name}</h3>
          {location && <p className="text-sm text-muted">{location}</p>}
          {profile.causes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.causes.map((cause) => (
                <span key={cause} className={`rounded-full px-3 py-1 text-xs font-semibold ${CATEGORY_META[categoryOf(cause)].classes}`}>
                  {CATEGORY_META[categoryOf(cause)].label}
                </span>
              ))}
            </div>
          )}
          {profile.description && <p className="mt-3 text-sm text-muted">{profile.description}</p>}
          {profile.galleryUrls.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {profile.galleryUrls.slice(0, 3).map((url) => (
                <img key={url} src={url} alt="Foto de la galería" className="aspect-square w-full rounded-lg object-cover" />
              ))}
            </div>
          )}
          <p className="mt-4 border-t border-line pt-3 text-sm font-bold text-brand-deep">
            {opportunityCount === 0
              ? 'Sin convocatorias publicadas'
              : `${opportunityCount} ${opportunityCount === 1 ? 'convocatoria' : 'convocatorias'} publicadas →`}
          </p>
        </div>
      </div>
    </section>
  )
}
