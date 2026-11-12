import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, PageSpinner } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { type AdminReportGroup, REPORT_REASON_LABEL } from '../model/admin'
import { AdminPagination } from './AdminPagination'
import { AdminShell } from './AdminShell'

const PAGE_SIZE = 8

export function AdminDenunciasPage() {
  const [groups, setGroups] = useState<AdminReportGroup[] | null>(null)
  const [page, setPage] = useState(1)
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
      const nextPage = Math.min(page, Math.max(1, Math.ceil(refreshed.length / PAGE_SIZE)))
      setPage(nextPage)
      const pageGroups = refreshed.slice((nextPage - 1) * PAGE_SIZE, nextPage * PAGE_SIZE)
      const nextGroup = pageGroups.find((group) => group.opportunityId === activeId) ?? pageGroups[0]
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

  const visibleGroups = groups?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? []

  return (
    <AdminShell wide>
      <div className="p-5 lg:p-8">
      <h1 className="flex flex-wrap items-center gap-3 font-display text-3xl font-extrabold">Bandeja de denuncias <span className="rounded-lg border border-line bg-surface px-2 py-1 font-mono text-sm font-semibold text-faint">{total} pendientes · {groups?.length ?? 0} convocatorias</span></h1>
      <p className="mt-1 text-muted">No ves quién denunció. Resuelve desestimando o dando de baja.</p>
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <p role="status" className="mt-4 rounded-md bg-surface p-3 text-ink">{notice}</p>}
      {!groups && !error && <PageSpinner label="Cargando denuncias…" />}
      {groups?.length === 0 && <p className="mt-6 rounded-xl border border-line bg-surface p-6 text-muted">No hay denuncias pendientes.</p>}

      {!!groups?.length && (
        <div className="mt-7 grid gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
          <div><ul className="grid content-start gap-3" aria-label="Convocatorias denunciadas">
            {visibleGroups.map((group) => (
              <li key={group.opportunityId}>
                <button type="button" onClick={() => { setActiveId(group.opportunityId); setSelectedReportId(group.reports[0]?.id ?? null); setReason('') }}
                  className={`w-full rounded-2xl border-2 bg-surface p-5 text-left transition ${group.opportunityId === activeId ? 'border-danger shadow-soft' : 'border-line hover:bg-white'}`}>
                  <span className="mb-2 block font-mono text-xs text-faint">{group.opportunityId.slice(0, 8)}</span>
                  <span className="block font-display text-lg font-extrabold">{group.title ?? 'Convocatoria'}</span>
                  <span className="mt-2 block text-sm font-semibold text-danger-text">{group.count} denuncia{group.count === 1 ? '' : 's'} pendiente{group.count === 1 ? '' : 's'}</span>
                </button>
              </li>
            ))}
          </ul>{groups && <div className="mt-4 overflow-hidden rounded-xl border border-line"><AdminPagination page={page} pageSize={PAGE_SIZE} total={groups.length} onPageChange={(next) => { setPage(next); const first = groups[(next - 1) * PAGE_SIZE]; setActiveId(first?.opportunityId ?? null); setSelectedReportId(first?.reports[0]?.id ?? null); setReason('') }} /></div>}</div>

          {active && (
            <section className="overflow-hidden rounded-2xl border border-line bg-surface" aria-label="Resolver denuncia">
              <div className="border-b border-line p-6"><h2 className="font-display text-2xl font-extrabold">{active.title ?? 'Convocatoria'}</h2><p className="mt-1 text-sm text-muted">{active.count} denuncia{active.count === 1 ? '' : 's'} pendiente{active.count === 1 ? '' : 's'} · selecciona un motivo para resolverlo.</p></div>
              <div className="p-6"><p className="text-sm font-bold uppercase tracking-wide text-faint">Motivos reportados</p>
              <ul className="mt-4 grid gap-2" aria-label="Motivos reportados">
                {active.reports.map((report) => (
                  <li key={report.id}>
                    <button type="button" aria-pressed={selected?.id === report.id} onClick={() => { setSelectedReportId(report.id); setReason('') }}
                      className={`w-full rounded-xl border px-4 py-3 text-left ${selected?.id === report.id ? 'border-danger bg-danger-soft/30' : 'border-line bg-paper'}`}>
                      <span className="font-semibold">{REPORT_REASON_LABEL[report.reason]}</span>
                      {report.comment && <span className="mt-1 block text-sm text-muted">{report.comment}</span>}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2 rounded-xl bg-paper p-4" role="group" aria-label="Motivos rápidos">
                <span className="w-full text-sm font-semibold">Si la das de baja, ¿qué motivo verá el gestor?</span>
                {[...new Set(active.reports.map((report) => report.reason))].map((value) => <button key={value} type="button" onClick={() => setReason(REPORT_REASON_LABEL[value])} className="focus-ring rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:border-danger">{REPORT_REASON_LABEL[value]}</button>)}
              </div>
              <label className="mt-6 block text-sm font-semibold" htmlFor="resolution-reason">Motivo de la decisión (lo verá el gestor si das de baja)</label>
              <textarea id="resolution-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500}
                className="focus-ring mt-2 min-h-24 w-full rounded-md border border-line bg-surface p-3" />
              </div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/40 p-5"><span className="text-xs text-faint">Acción inmediata · queda en auditoría</span><div className="flex gap-2">
                <button type="button" disabled={updating || !reason.trim()} onClick={() => resolve('dismiss')}
                  className="focus-ring rounded-md border border-line px-4 py-2.5 font-semibold disabled:opacity-50">Desestimar</button>
                <button type="button" disabled={updating || !reason.trim()} onClick={() => resolve('uphold')}
                  className="focus-ring rounded-md bg-danger px-4 py-2.5 font-semibold text-white disabled:opacity-50">Dar de baja</button>
              </div></div>
            </section>
          )}
        </div>
      )}
      </div>
    </AdminShell>
  )
}
