import { Avatar, ImageUploadButton } from '@/shared/ui'
import { interestOptions, type VolunteerProfile } from '../model/profile'

const AVAILABILITY_SHORT: Record<string, string> = {
  weekday_mornings: 'L-V mañana',
  weekday_afternoons: 'L-V tarde',
  weekday_evenings: 'L-V noche',
  weekends: 'fines de semana',
  flexible: 'horario flexible',
}

/** Mirrors the "Así te ve una organización" preview from the UI design. */
export function ProfilePreviewCard({
  profile,
  onUploadPhoto,
}: {
  profile: VolunteerProfile
  onUploadPhoto: (file: File) => void
}) {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Tu nombre'
  const location = [profile.district, profile.department].filter(Boolean).join(', ')
  const availability = profile.availability ? AVAILABILITY_SHORT[profile.availability] : null
  const subtitle = [location, availability].filter(Boolean).join(' · ')
  const interestLabels = profile.interests
    .slice(0, 1)
    .map((value) => interestOptions.find((option) => option.value === value)?.label ?? value)
  const skillLabels = profile.skills.slice(0, 1).map((skill) => skill.label)

  return (
    <section className="overflow-hidden rounded-xl border border-line shadow-soft">
      <div className="flex items-center gap-2 bg-ink px-4 py-3 text-xs font-semibold text-white">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        Así te ve una organización
      </div>
      <div className="bg-surface p-5">
        <div className="flex items-center gap-3">
          <div className="relative inline-block">
            {profile.profilePhotoUrl ? (
              <img src={profile.profilePhotoUrl} alt={fullName} className="size-11 rounded-full object-cover" />
            ) : (
              <Avatar name={fullName} />
            )}
            <ImageUploadButton
              label="Cambiar foto de perfil"
              onSelect={onUploadPhoto}
              className="absolute -bottom-1 -right-1 size-5"
            />
          </div>
          <div>
            <p className="font-semibold">{fullName}</p>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
        </div>
        {(interestLabels.length > 0 || skillLabels.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {interestLabels.map((label) => (
              <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-cat-educacion-soft px-3 py-1 text-xs font-semibold text-cat-educacion-text">
                <span className="size-1.5 rounded-full bg-current" />
                {label}
              </span>
            ))}
            {skillLabels.map((label) => (
              <span key={label} className="rounded-full bg-neutral-soft px-3 py-1 text-xs font-semibold text-muted">
                {label}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
