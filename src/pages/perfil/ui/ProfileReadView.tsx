import { Button } from '@/shared/ui'
import {
  availabilityOptions,
  interestOptions,
  type VolunteerProfile,
} from '../model/profile'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function ProfileReadView({ profile, onEdit }: { profile: VolunteerProfile; onEdit: () => void }) {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Tu nombre'
  const firstName = profile.firstName || fullName
  const location = [profile.district, profile.department].filter(Boolean).join(', ')
  const availabilityLabel = availabilityOptions.find((option) => option.value === profile.availability)?.label
  const interestLabels = profile.interests.map(
    (value) => interestOptions.find((option) => option.value === value)?.label ?? value,
  )

  return (
    <div>
      <div className="relative">
        {profile.bannerPhotoUrl ? (
          <img src={profile.bannerPhotoUrl} alt="Banner de tu perfil" className="h-40 w-full rounded-arch object-cover" />
        ) : (
          <div className="h-40 rounded-arch bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        )}
        <div className="relative z-10 mx-5 -mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-6 shadow-pop">
          <div className="flex items-center gap-4">
            {profile.profilePhotoUrl ? (
              <img src={profile.profilePhotoUrl} alt={fullName} className="size-16 rounded-full object-cover" />
            ) : (
              <span className="flex size-16 items-center justify-center rounded-full bg-brand-soft font-display text-xl font-bold text-brand-deep">
                {initials(fullName)}
              </span>
            )}
            <div>
              <h1 className="font-display text-2xl font-extrabold">{fullName}</h1>
              <p className="text-muted">{location || 'Completa tu ubicación'}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!profile.isComplete && <span className="rounded-full bg-warning-soft px-3 py-1 text-sm font-semibold text-warning-text">Perfil incompleto</span>}
            <Button data-onboarding-target="tour-edit-profile" fullWidth={false} onClick={onEdit}>
              Editar perfil
            </Button>
          </div>
        </div>
      </div>

      {!profile.isComplete && (
        <p className="mx-5 mt-3 text-sm text-muted">
          En <strong className="text-ink">Editar perfil</strong> puedes ver qué datos faltan, completarlos y guardar los cambios.
        </p>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-5">
          {profile.bio && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="font-display text-2xl font-extrabold">Sobre {firstName}</h2>
              <p className="mt-3 leading-7 text-muted">{profile.bio}</p>
            </section>
          )}

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">Datos</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted">Disponibilidad</p>
                <p className="font-display text-lg font-extrabold">{availabilityLabel ?? 'Sin definir'}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Ubicación</p>
                <p className="font-display text-lg font-extrabold">{location || 'Sin definir'}</p>
              </div>
            </div>
            {interestLabels.length > 0 && (
              <div className="mt-5 border-t border-line pt-5">
                <p className="mb-2 text-sm font-semibold text-ink">Áreas que le interesan</p>
                <div className="flex flex-wrap gap-2">
                  {interestLabels.map((label) => (
                    <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-cat-educacion-soft px-3 py-1 text-xs font-semibold text-cat-educacion-text">
                      <span className="size-1.5 rounded-full bg-current" /> {label}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {profile.skills.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold text-ink">Habilidades</p>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span key={skill.label} className="rounded-full border border-line px-3 py-1 text-sm font-semibold">
                      {skill.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {profile.experience && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="font-display text-2xl font-extrabold">Experiencia</h2>
              <p className="mt-3 leading-7 text-muted">{profile.experience}</p>
            </section>
          )}
        </div>

        <aside className="grid h-fit gap-5">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="font-display text-lg font-bold">Tu CV</p>
            <p className="mt-2 text-sm text-muted">
              {profile.hasCv ? 'Tienes un CV cargado. Solo lo ven las organizaciones a las que postulas.' : 'Aún no subes tu CV.'}
            </p>
          </div>

          {profile.galleryPhotoUrls.length > 0 && (
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-lg font-bold">Galería</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {profile.galleryPhotoUrls.map((url) => (
                  <img key={url} src={url} alt="Foto de la galería" className="aspect-square w-full rounded-lg object-cover" />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
