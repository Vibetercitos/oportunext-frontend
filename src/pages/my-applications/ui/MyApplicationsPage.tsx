import { useEffect, useState } from 'react'
import { applicationApi, type ApplicationPage } from '@/entities/application'
import { describeError } from '@/shared/api'
import { Alert, PageSpinner } from '@/shared/ui'
import { ApplicationCard } from './ApplicationCard'

type Filter = 'all' | 'active' | 'resolved'

export function MyApplicationsPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ApplicationPage | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let cancelled = false
    applicationApi.mine(filter, page).then((result) => { if (!cancelled) setData(result) }).catch((error: unknown) => { if (!cancelled) setLoadError(describeError(error)) })
    return () => { cancelled = true }
  }, [filter, page, refresh])

  function reload() {
    setData(null)
    setLoadError(null)
    setRefresh((value) => value + 1)
  }

  async function withdraw(id: string) {
    setWithdrawingId(id)
    setActionError(null)
    try {
      await applicationApi.withdraw(id)
      reload()
    } catch (error) {
      setActionError(describeError(error))
    }
    setWithdrawingId(null)
  }

  if (loadError) return <main className="mx-auto max-w-5xl px-5 py-10"><Alert tone="error">{loadError}</Alert><button type="button" onClick={reload} className="focus-ring mt-4 rounded-md border border-line px-4 py-2 font-semibold">Reintentar</button></main>
  if (!data) return <PageSpinner label="Cargando tus postulaciones…" />

  const tabs: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: 'Todas', count: data.counts.all },
    { value: 'active', label: 'En curso', count: data.counts.active },
    { value: 'resolved', label: 'Resueltas', count: data.counts.resolved },
  ]

  return <main className="mx-auto max-w-5xl px-5 py-10">
    <div className="flex flex-wrap items-start justify-between gap-6">
      <div><h1 data-onboarding-target="tour-applications" className="font-display text-5xl font-extrabold tracking-tight">Mis postulaciones</h1><p className="mt-2 text-muted">Te avisamos por correo en cada cambio de estado.</p></div>
      <div className="flex gap-6 text-right">
        <div><p className="font-display text-2xl font-extrabold text-success-text">{data.counts.accepted}</p><p className="text-xs text-muted">aceptada{data.counts.accepted === 1 ? '' : 's'}</p></div>
        <div><p className="font-display text-2xl font-extrabold text-warning-text">{data.counts.active}</p><p className="text-xs text-muted">en curso</p></div>
      </div>
    </div>
    {actionError && <div className="mt-5"><Alert tone="error">{actionError}</Alert></div>}
    <div className="mt-6 flex flex-wrap gap-2">{tabs.map((tab) => <button key={tab.value} type="button" onClick={() => { if (tab.value === filter && page === 1) return; setData(null); setLoadError(null); setFilter(tab.value); setPage(1) }} className={`focus-ring min-h-10 rounded-full px-4 text-sm font-semibold transition ${filter === tab.value ? 'bg-ink text-white' : 'border border-line bg-surface text-muted hover:bg-paper'}`}>{tab.label} · {tab.count}</button>)}</div>
    <div className="mt-6 grid gap-5">{data.items.length ? data.items.map((application) => <ApplicationCard key={application.id} application={application} onWithdraw={(id) => void withdraw(id)} withdrawing={withdrawingId === application.id} />) : <p className="rounded-xl border border-line bg-surface p-8 text-center text-muted">No hay postulaciones en esta sección.</p>}</div>
    {data.total > data.pageSize && <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => { setData(null); setPage((value) => Math.max(1, value - 1)) }} disabled={page === 1} className="focus-ring rounded-md border border-line px-4 py-2 disabled:opacity-50">Anterior</button><button type="button" onClick={() => { setData(null); setPage((value) => value + 1) }} disabled={page * data.pageSize >= data.total} className="focus-ring rounded-md border border-line px-4 py-2 disabled:opacity-50">Siguiente</button></div>}
  </main>
}
