import { Avatar } from '@/shared/ui'
import { interestOptions } from '../model/profile'
import type { VolunteerProfile } from '../model/profile'

/** Mirrors the "Así te ve una organización" preview from the UI design. */
export function ProfilePreviewCard({ profile }: { profile: VolunteerProfile }) {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Tu nombre'
  const location = [profile.district, profile.department].filter(Boolean).join(', ')
  const interestLabels = profile.interests.map(
    (value) => interestOptions.find((option) => option.value === value)?.label ?? value,
  )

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
          {profile.profilePhotoUrl ? (
            <img src={profile.profilePhotoUrl} alt={fullName} className="size-11 rounded-full object-cover" />
          ) : (
            <Avatar name={fullName} />
          )}
          <div>
            <p className="font-semibold">{fullName}</p>
            {location && <p className="text-sm text-muted">{location}</p>}
          </div>
        </div>
        {(interestLabels.length > 0 || profile.skills.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {interestLabels.map((label) => (
              <span key={label} className="rounded-full bg-cat-educacion-soft px-3 py-1 text-xs font-semibold text-cat-educacion-text">
                {label}
              </span>
            ))}
            {profile.skills.map((skill) => (
              <span key={skill.label} className="rounded-full bg-neutral-soft px-3 py-1 text-xs font-semibold text-muted">
                {skill.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
