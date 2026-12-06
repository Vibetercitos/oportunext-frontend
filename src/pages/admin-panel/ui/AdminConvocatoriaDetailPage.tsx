import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { type Opportunity, OpportunityStatusBadge } from '@/entities/convocatoria'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { formatDate } from '../model/admin'
import { AdminShell } from './AdminShell'
import { AdminOpportunityDetailSkeleton } from './AdminSkeleton'

/** Outside the component: React Compiler 1.0 fails on optional chaining inside a logical test. */
function placeOf(location: Opportunity['location']) {
  return [location?.district, location?.province, location?.department].filter(Boolean).join(', ') || 'Sin especificar'
}

export function AdminConvocatoriaDetailPage() {
  const { id } = useParams()
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    adminApi.getOpportunity(id).then((item) => { if (!cancelled) setOpportunity(item) })
      .catch((caught: unknown) => { if (!cancelled) setError(describeError(caught)) })
    return () => { cancelled = true }
  }, [id])

  async function remove() {
    if (!id || !reason.trim()) return
    setSaving(true)
    setError(null)
    try {
      await adminApi.removeOpportunity(id, reason.trim())
      setOpportunity(await adminApi.getOpportunity(id))
      setConfirming(false)
    } catch (caught) { setError(describeError(caught)) }
    setSaving(false)
  }

  return <AdminShell>
    <div className="mx-auto max-w-6xl">
      <Link to={ROUTES.adminOpportunities} className="focus-ring mb-6 inline-flex text-sm font-semibold text-brand-deep">← Volver a convocatorias</Link>
      {error && <Alert tone="error">{error}</Alert>}
      {!opportunity && !error && <AdminOpportunityDetailSkeleton />}
      {opportunity && <>
        <header className="mb-7 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-3"><OpportunityStatusBadge status={opportunity.status} /><span className="font-mono text-sm text-faint">{opportunity.id}</span></div>
            <h1 className="font-display text-3xl font-extrabold text-ink">{opportunity.title}</h1>
            <p className="mt-2 text-muted">{opportunity.organization.name}{opportunity.location?.department ? ` · ${opportunity.location.department}` : ''}</p>
          </div>
          {opportunity.status === 'published' && <button type="button" onClick={() => setConfirming(true)} className="focus-ring rounded-xl border border-danger/40 bg-surface px-5 py-3 font-semibold text-danger-text">Dar de baja</button>}
        </header>
        {confirming && <form onSubmit={(event) => { event.preventDefault(); void remove() }} className="mb-6 grid gap-3 rounded-2xl border border-danger/30 bg-surface p-5">
          <label className="grid gap-2 text-sm font-semibold">Motivo de la baja (lo verá el gestor)<textarea value={reason} onChange={(event) => setReason(event.target.value)} required maxLength={500} rows={3} className="focus-ring rounded-lg border border-line p-3 font-normal" /></label>
          <div className="flex gap-2"><button disabled={saving || !reason.trim()} className="focus-ring rounded-lg bg-danger px-4 py-2 font-semibold text-white disabled:opacity-40">Confirmar baja</button><button type="button" onClick={() => setConfirming(false)} className="focus-ring rounded-lg border border-line px-4 py-2">Cancelar</button></div>
        </form>}
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-line bg-surface p-6"><h2 className="font-display text-xl font-bold">Información</h2><dl className="mt-4 grid gap-3 text-sm">
            <div><dt className="text-faint">Descripción</dt><dd className="mt-1 whitespace-pre-wrap">{opportunity.description || 'Sin descripción'}</dd></div>
            <div><dt className="text-faint">Requisitos</dt><dd className="mt-1 whitespace-pre-wrap">{opportunity.requirements || 'Sin requisitos'}</dd></div>
            <div><dt className="text-faint">Habilidades</dt><dd className="mt-1">{opportunity.skills?.length ? opportunity.skills.join(', ') : 'Sin especificar'}</dd></div>
          </dl></section>
          <section className="rounded-2xl border border-line bg-surface p-6"><h2 className="font-display text-xl font-bold">Datos de la convocatoria</h2><dl className="mt-4 divide-y divide-line text-sm">
            {([['Organización', opportunity.organization.name], ['Inicio', opportunity.startDate ? formatDate(`${opportunity.startDate}T12:00:00`) : 'Sin fecha'], ['Cierre', opportunity.endDate ? formatDate(`${opportunity.endDate}T12:00:00`) : 'Sin fecha'], ['Cupos', opportunity.slots?.toString() ?? 'Sin especificar'], ['Modalidad', opportunity.modality ?? 'Sin especificar'], ['Horario', opportunity.schedule ?? 'Sin especificar'], ['Ubicación', placeOf(opportunity.location)]] as const).map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-3"><dt className="text-faint">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}
          </dl></section>
        </div>
        {opportunity.removal && <section className="mt-5 rounded-2xl border border-danger/20 bg-danger-soft p-6"><h2 className="font-bold text-danger-text">Motivo de la baja</h2><p className="mt-2">{opportunity.removal.reason}</p></section>}
      </>}
    </div>
  </AdminShell>
}
