import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, PageSpinner } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { type AdminReportGroup, REPORT_REASON_LABEL } from '../model/admin'
import { AdminShell } from './AdminShell'

export function AdminDenunciasPage() {
  const [groups, setGroups] = useState<AdminReportGroup[] | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    let cancelled = false
    adminApi.listPendingReports().then((items) => {
      if (cancelled) return
      setGroups(items)
      setActiveId(items[0]?.opportunityId ?? null)
      setSelectedReportId(items[0]?.reports[0]?.id ?? null)
    }).catch((caught: unknown) => {
      if (!cancelled) setError(describeError(caught))
    })
    return () => { cancelled = true }
  }, [])

  const active = groups?.find((group) => group.opportunityId === activeId) ?? null
  const selected = active?.reports.find((report) => report.id === selectedReportId) ?? active?.reports[0] ?? null
  const total = groups?.reduce((sum, group) => sum + group.count, 0) ?? 0

  async function resolve(decision: 'dismiss' | 'uphold') {
    if (!selected || !reason.trim()) return
    setUpdating(true)
    setError(null)
    setNotice(null)
    try {
      await adminApi.resolveReport(selected.id, decision, reason.trim())
      const refreshed = await adminApi.listPendingReports()
      setGroups(refreshed)
      const nextGroup = refreshed.find((group) => group.opportunityId === activeId) ?? refreshed[0]
      setActiveId(nextGroup?.opportunityId ?? null)
      setSelectedReportId(nextGroup?.reports[0]?.id ?? null)
      setReason('')
      setNotice(decision === 'uphold' ? 'Denuncia confirmada. Convocatoria dada de baja.' : 'Denuncia desestimada.')
    } catch (caught) {
      setError(describeError(caught))
    } finally {
      setUpdating(false)
    }
  }

  return (
    <AdminShell>
      <h1 className="font-display text-3xl font-extrabold">Bandeja de denuncias</h1>
      <p className="mt-1 text-muted">{total} pendientes · {groups?.length ?? 0} convocatorias. No se muestra quién denunció.</p>
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <p role="status" className="mt-4 rounded-md bg-surface p-3 text-ink">{notice}</p>}
      {!groups && !error && <PageSpinner label="Cargando denuncias…" />}
      {groups?.length === 0 && <p className="mt-6 rounded-xl border border-line bg-surface p-6 text-muted">No hay denuncias pendientes.</p>}

      {!!groups?.length && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[320px_1fr]">
          <ul className="grid content-start gap-3" aria-label="Convocatorias denunciadas">
            {groups.map((group) => (
              <li key={group.opportunityId}>
                <button type="button" onClick={() => { setActiveId(group.opportunityId); setSelectedReportId(group.reports[0]?.id ?? null); setReason('') }}
                  className={`w-full rounded-xl border-2 bg-surface p-4 text-left transition ${group.opportunityId === activeId ? 'border-danger' : 'border-line hover:bg-paper'}`}>
                  <span className="font-display text-lg font-extrabold">{group.title ?? 'Convocatoria'}</span>
                  <span className="mt-1 block text-sm text-danger-text">{group.count} denuncia{group.count === 1 ? '' : 's'} pendiente{group.count === 1 ? '' : 's'}</span>
                </button>
              </li>
            ))}
          </ul>

          {active && (
            <section className="rounded-xl border border-line bg-surface p-6" aria-label="Resolver denuncia">
              <h2 className="font-display text-2xl font-extrabold">{active.title ?? 'Convocatoria'}</h2>
              <p className="mt-1 text-sm text-muted">Elige una denuncia para desestimarla o confirma una para dar de baja la convocatoria.</p>
              <ul className="mt-5 grid gap-2" aria-label="Motivos reportados">
                {active.reports.map((report) => (
                  <li key={report.id}>
                    <button type="button" aria-pressed={selected?.id === report.id} onClick={() => { setSelectedReportId(report.id); setReason('') }}
                      className={`w-full rounded-lg border px-4 py-3 text-left ${selected?.id === report.id ? 'border-danger bg-paper' : 'border-line bg-paper'}`}>
                      <span className="font-semibold">{REPORT_REASON_LABEL[report.reason]}</span>
                      {report.comment && <span className="mt-1 block text-sm text-muted">{report.comment}</span>}
                    </button>
                  </li>
                ))}
              </ul>
              <label className="mt-6 block text-sm font-semibold" htmlFor="resolution-reason">Motivo de la decisión (lo verá el gestor si das de baja)</label>
              <textarea id="resolution-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500}
                className="focus-ring mt-2 min-h-24 w-full rounded-md border border-line bg-surface p-3" />
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" disabled={updating || !reason.trim()} onClick={() => resolve('dismiss')}
                  className="focus-ring rounded-md border border-line px-4 py-2.5 font-semibold disabled:opacity-50">Desestimar</button>
                <button type="button" disabled={updating || !reason.trim()} onClick={() => resolve('uphold')}
                  className="focus-ring rounded-md bg-danger px-4 py-2.5 font-semibold text-white disabled:opacity-50">Dar de baja</button>
              </div>
            </section>
          )}
        </div>
      )}
    </AdminShell>
  )
}
