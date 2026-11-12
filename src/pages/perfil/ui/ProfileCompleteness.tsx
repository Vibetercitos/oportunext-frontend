import { Chip } from '@/shared/ui'
import type { VolunteerProfile } from '../model/profile'
import { missingProfileLabels } from '../model/profile'

const RADIUS = 58
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const REQUIRED_FIELDS = Object.keys(missingProfileLabels).length

export function ProfileCompleteness({ profile }: { profile: VolunteerProfile }) {
  const percent = profile.isComplete
    ? 100
    : Math.max(0, Math.round(((REQUIRED_FIELDS - profile.missingFields.length) / REQUIRED_FIELDS) * 100))
  const offset = CIRCUMFERENCE * (1 - percent / 100)

  return (
    <section className="rounded-xl border border-line bg-surface p-7 text-center" aria-label="Estado del perfil">
      <div className="relative mx-auto size-[132px]">
        <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">
          <circle cx="66" cy="66" r={RADIUS} fill="none" stroke="var(--color-brand-soft)" strokeWidth="12" />
          <circle
            cx="66"
            cy="66"
            r={RADIUS}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform="rotate(-90 66 66)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-extrabold text-brand-deep">{percent}%</span>
          <span className="text-xs text-muted">completo</span>
        </div>
      </div>
      <h2 className="mt-3 font-display text-lg font-bold">
        {profile.isComplete ? '¡Listo para postular!' : 'Perfil incompleto'}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        {profile.isComplete
          ? 'Las organizaciones ya pueden ver tu perfil completo.'
          : 'Completa lo que falta para que las organizaciones vean tu perfil completo.'}
      </p>
      {profile.missingFields.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {profile.missingFields.map((field) => (
            <Chip key={field}>{missingProfileLabels[field]}</Chip>
          ))}
        </div>
      )}
    </section>
  )
}
