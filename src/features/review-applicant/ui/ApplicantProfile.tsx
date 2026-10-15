import { useState } from 'react'
import { applicationApi, type ApplicantProfile as ApplicantProfileData } from '@/entities/application'
import { describeError } from '@/shared/api'
import { Alert, Button } from '@/shared/ui'

export function ApplicantProfile({ applicationId, profile }: { applicationId: string; profile: ApplicantProfileData }) {
  const [cv, setCv] = useState<{ url: string; expiresAt: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Voluntario'
  const place = [profile.district, profile.province, profile.department].filter(Boolean).join(', ')

  async function openCv() {
    setLoading(true)
    setError(null)
    try {
      setCv(await applicationApi.cvUrl(applicationId))
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setLoading(false)
    }
  }

  return <div className="grid gap-5">
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex items-center gap-4">
        {profile.profilePhotoUrl && <img src={profile.profilePhotoUrl} alt="" className="size-20 rounded-xl object-cover" />}
        <div><h1 className="font-display text-3xl font-extrabold">{name}</h1>{place && <p className="text-muted">{place}</p>}</div>
      </div>
      {profile.bio && <p className="mt-5 whitespace-pre-line text-muted">{profile.bio}</p>}
      {profile.experience && <p className="mt-3 text-muted"><strong className="text-ink">Experiencia:</strong> {profile.experience}</p>}
      {profile.availability && <p className="mt-3 text-muted"><strong className="text-ink">Disponibilidad:</strong> {profile.availability}</p>}
      <div className="mt-4 flex flex-wrap gap-2">{profile.skills.map((skill) => <span key={skill.label} className="rounded-full bg-brand-soft px-3 py-1 text-sm text-brand-deep">{skill.label}</span>)}</div>
    </section>
    <section className="rounded-xl border border-line bg-surface p-6">
      <h2 className="font-display text-xl font-bold">CV</h2>
      {!profile.hasCv && <p className="mt-2 text-muted">Este voluntario no ha subido un CV.</p>}
      {profile.hasCv && !cv && <Button fullWidth={false} className="mt-3" disabled={loading} onClick={() => void openCv()}>{loading ? 'Abriendo…' : 'Ver CV'}</Button>}
      {error && <div className="mt-3"><Alert tone="error">{error}</Alert></div>}
      {cv && <div className="mt-3 space-y-3"><iframe title={`CV de ${name}`} src={cv.url} className="h-[32rem] w-full rounded-lg border border-line" /><a href={cv.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-deep underline">Abrir CV en otra pestaña</a></div>}
    </section>
  </div>
}
