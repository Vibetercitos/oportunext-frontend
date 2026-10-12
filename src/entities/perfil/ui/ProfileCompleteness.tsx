import { Badge, Chip, StatTile } from '@/shared/ui'
import type { VolunteerProfile } from '../model/profile'
import { missingProfileLabels } from '../model/profile'

export function ProfileCompleteness({ profile }: { profile: VolunteerProfile }) {
  const percent = profile.isComplete
    ? 100
    : Math.max(0, Math.round(((12 - profile.missingFields.length) / 12) * 100))

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-soft" aria-label="Estado del perfil">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">Completitud</p>
          <h2 className="font-display text-2xl font-extrabold">
            {profile.isComplete ? 'Perfil completo' : 'Perfil incompleto'}
          </h2>
        </div>
        <Badge tone={profile.isComplete ? 'success' : 'warning'} dot>
          {profile.isComplete ? 'Listo' : 'Pendiente'}
        </Badge>
      </div>
      <div className="mt-4">
        <StatTile value={`${percent}%`} label="avance del perfil" tone={profile.isComplete ? 'success' : 'brand'} />
      </div>
      {profile.missingFields.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-muted">Falta completar</p>
          <div className="flex flex-wrap gap-2">
            {profile.missingFields.map((field) => (
              <Chip key={field}>{missingProfileLabels[field]}</Chip>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
