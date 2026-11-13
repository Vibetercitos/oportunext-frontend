import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/shared/config'
import { type Opportunity, type OpportunityStatus, OpportunityStatusBadge } from '@/entities/convocatoria'
import { describeError } from '@/shared/api'
import { Alert } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { formatDate } from '../model/admin'
import { readSavedOpportunityViews, writeSavedOpportunityViews, type OpportunityViewTab, type OpportunityViewSort, type SavedOpportunityView } from '../model/saved-opportunity-views'
import { AdminPagination } from './AdminPagination'
import { AdminShell } from './AdminShell'
import { AdminTableSkeleton } from './AdminSkeleton'

const PAGE_SIZE = 20
const TODAY = new Date()
type View = OpportunityViewTab
const shortDate = (value: string) => new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`))

function RemovalForm({ opportunity, onDone, onCancel }: { opportunity: Opportunity; onDone: () => void; onCancel: () => void }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try { await adminApi.removeOpportunity(opportunity.id, reason.trim()); onDone() }
    catch (caught) { setError(describeError(caught)) }
    finally { setSaving(false) }
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4">
    <form role="dialog" aria-modal="true" aria-labelledby="opportunity-removal-title" onKeyDown={(event) => { if (event.key === 'Escape' && !saving) onCancel() }} onSubmit={submit} className="grid w-full max-w-md gap-4 rounded-2xl border border-line bg-surface p-6 shadow-2xl">
      <div><h2 id="opportunity-removal-title" className="font-display text-xl font-extrabold text-ink">Dar de baja convocatoria</h2><p className="mt-1 text-sm text-muted">{opportunity.title}</p></div>
      <label className="grid gap-2 text-sm font-semibold">Motivo de la baja (lo verá el gestor)
        <textarea autoFocus value={reason} onChange={(event) => setReason(event.target.value)} required maxLength={500} rows={3} className="focus-ring rounded-lg border border-line bg-surface p-3 font-normal" />
      </label>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex justify-end gap-2"><button type="button" onClick={onCancel} disabled={saving} className="focus-ring rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold">Cancelar</button><button type="submit" disabled={saving || !reason.trim()} className="focus-ring rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Dando de baja…' : 'Confirmar baja'}</button></div>
    </form>
  </div>
}

export function AdminConvocatoriasPage() {
  const [status, setStatus] = useState<OpportunityStatus | 'all'>('all')
  const [view, setView] = useState<View>('all')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<{ items: Opportunity[]; total: number } | null>(null)
  const [reports, setReports] = useState<Record<string, number>>({})
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<OpportunityViewSort>('title')
  const [department, setDepartment] = useState('all')
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkReason, setBulkReason] = useState('')
  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkSaving, setBulkSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [openMenu, setOpenMenu] = useState<'filters' | 'sort' | string | null>(null)
  const [savedViews, setSavedViews] = useState(readSavedOpportunityViews)
  const [saveOpen, setSaveOpen] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (event.key === '/') { event.preventDefault(); document.getElementById('opportunity-search')?.focus() }
      if (event.key.toLowerCase() === 'f') { event.preventDefault(); setOpenMenu('filters') }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    let cancelled = false
    adminApi.listOpportunities(status === 'all' ? undefined : status, page, PAGE_SIZE).then((data) => {
      if (!cancelled) setResult({ items: data.items, total: data.total })
    }).catch((caught: unknown) => { if (!cancelled) setError(describeError(caught)) })
    return () => { cancelled = true }
  }, [status, page, reloadKey])

  useEffect(() => {
    let cancelled = false
    adminApi.listPendingReports().then((groups) => {
      if (!cancelled) setReports(Object.fromEntries(groups.map((group) => [group.opportunityId, group.count])))
    }).catch(() => { /* The opportunity list remains usable if reports are unavailable. */ })
    return () => { cancelled = true }
  }, [reloadKey])

  const visible = useMemo(() => {
    const week = new Date(TODAY.getTime() + 7 * 24 * 60 * 60 * 1000)
    return (result?.items ?? []).filter((item) => {
      if (search && !`${item.title} ${item.organization.name}`.toLowerCase().includes(search.toLowerCase())) return false
      if (department !== 'all' && item.location?.department !== department) return false
      if (view === 'reported' && !reports[item.id]) return false
      if (view === 'closing' && (!item.endDate || new Date(`${item.endDate}T23:59:59`) < TODAY || new Date(`${item.endDate}T23:59:59`) > week)) return false
      return true
    }).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : (a.endDate ?? '9999').localeCompare(b.endDate ?? '9999'))
  }, [result, reports, search, sort, view, department])

  const selected = (result?.items ?? []).filter((item) => selectedIds.includes(item.id))
  const allVisibleSelected = visible.length > 0 && visible.every((item) => selectedIds.includes(item.id))

  function exportCsv() {
    const rows = selected.length ? selected : visible
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`
    const csv = [['ID', 'Convocatoria', 'Organización', 'Estado', 'Denuncias pendientes', 'Cierre'], ...rows.map((item) => [item.id, item.title, item.organization.name, item.status, String(reports[item.id] ?? 0), item.endDate ?? ''])].map((row) => row.map(escape).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'convocatorias-admin.csv'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function removeSelected() {
    if (!bulkReason.trim() || selected.length === 0) return
    setBulkSaving(true)
    setError(null)
    const outcomes = await Promise.allSettled(selected.map((item) => adminApi.removeOpportunity(item.id, bulkReason.trim())))
    const succeeded = outcomes.filter((result) => result.status === 'fulfilled').length
    const failed = outcomes.length - succeeded
    setBulkSaving(false)
    setBulkOpen(false)
    setBulkReason('')
    setSelectedIds([])
    setReloadKey((key) => key + 1)
    setNotice(`${succeeded} convocatoria${succeeded === 1 ? '' : 's'} dada${succeeded === 1 ? '' : 's'} de baja${failed ? `; ${failed} no se pudieron actualizar` : ''}`)
  }

  const detailPath = (id: string) => ROUTES.adminOpportunityDetail.replace(':id', id)
  const changeStatus = (next: OpportunityStatus | 'all') => { if (next !== status || page !== 1) setResult(null); setStatus(next); setPage(1); setSelectedIds([]); setError(null); setOpenMenu(null) }
  const statusLabel = status === 'published' ? 'Publicada' : status === 'draft' ? 'Borrador' : status === 'closed' ? 'Cerrada' : 'Dada de baja'
  const statusOptions: { value: OpportunityStatus | 'all'; label: string }[] = [{ value: 'all', label: 'Todos los estados' }, { value: 'published', label: 'Publicada' }, { value: 'draft', label: 'Borrador' }, { value: 'closed', label: 'Cerrada' }, { value: 'removed', label: 'Dada de baja' }]
  const departments = [...new Set((result?.items ?? []).map((item) => item.location?.department).filter((value): value is string => Boolean(value)))].sort()

  function saveCurrentView(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = saveName.trim()
    if (!name) return
    if (savedViews.some((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setSaveError('Ya existe una vista con ese nombre.')
      return
    }
    const saved: SavedOpportunityView = { id: crypto.randomUUID(), name, status, view, search: search.trim(), department, sort }
    const next = [...savedViews, saved]
    if (!writeSavedOpportunityViews(next)) {
      setSaveError('No se pudo guardar la vista en este navegador.')
      return
    }
    setSavedViews(next)
    setSaveOpen(false)
    setSaveName('')
    setSaveError(null)
    setOpenMenu(null)
    setNotice(`Vista «${name}» guardada en este navegador`)
  }

  function applySavedView(saved: SavedOpportunityView) {
    if (status !== saved.status || page !== 1) setResult(null)
    setStatus(saved.status)
    setView(saved.view)
    setSearch(saved.search)
    setDepartment(saved.department)
    setSort(saved.sort)
    setPage(1)
    setSelectedIds([])
    setError(null)
    setOpenMenu(null)
    setNotice(`Vista «${saved.name}» aplicada`)
  }

  function deleteSavedView(saved: SavedOpportunityView) {
    const next = savedViews.filter((item) => item.id !== saved.id)
    if (!writeSavedOpportunityViews(next)) {
      setError('No se pudo eliminar la vista guardada en este navegador.')
      return
    }
    setSavedViews(next)
    if (next.length === 0) setOpenMenu(null)
    setNotice(`Vista «${saved.name}» eliminada`)
  }

  return <AdminShell wide>
    <header className="flex min-h-[68px] flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-7 py-4">
      <h1 className="flex items-center gap-3 font-display text-[25px] font-extrabold tracking-tight text-ink">Convocatorias {result && <span className="rounded-md bg-paper px-2 py-1 font-mono text-sm font-medium tracking-normal text-faint">{result.total} total</span>}</h1>
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="relative block"><span className="sr-only">Buscar en esta página</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg><input id="opportunity-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar…" className="focus-ring h-10 w-64 rounded-xl border border-line bg-paper pl-10 pr-9 text-sm placeholder:text-faint" /><span aria-hidden="true" className="absolute right-3 top-2 font-mono text-faint">/</span></label>
        <div className="relative">
          <button type="button" aria-expanded={openMenu === 'filters'} onClick={() => setOpenMenu(openMenu === 'filters' ? null : 'filters')} className="focus-ring flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>Filtros <span className="rounded border border-line bg-paper px-1 font-mono text-[10px] text-faint">F</span></button>
          {openMenu === 'filters' && <div className="absolute right-0 top-12 z-20 w-56 rounded-xl border border-line bg-surface p-2 shadow-xl"><p className="px-2 py-1 text-xs font-bold uppercase text-faint">Estado</p>{statusOptions.map((option) => <button key={option.value} type="button" role="menuitemradio" aria-checked={status === option.value} onClick={() => changeStatus(option.value)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-paper ${status === option.value ? 'font-bold text-brand-deep' : ''}`}>{option.label}</button>)}{departments.length > 0 && <><p className="mt-2 border-t border-line px-2 py-2 text-xs font-bold uppercase text-faint">Departamento · página actual</p><button type="button" onClick={() => { setDepartment('all'); setOpenMenu(null) }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-paper">Todos</button>{departments.map((name) => <button key={name} type="button" onClick={() => { setDepartment(name); setOpenMenu(null) }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-paper">{name}</button>)}</>}</div>}
        </div>
        <div className="relative"><button type="button" aria-expanded={openMenu === 'sort'} onClick={() => setOpenMenu(openMenu === 'sort' ? null : 'sort')} className="focus-ring flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4"><path d="M4 7h16M7 12h10M10 17h4"/></svg>Ordenar</button>{openMenu === 'sort' && <div className="absolute right-0 top-12 z-20 w-48 rounded-xl border border-line bg-surface p-2 shadow-xl"><button type="button" aria-pressed={sort === 'title'} onClick={() => { setSort('title'); setOpenMenu(null) }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-paper">Nombre</button><button type="button" aria-pressed={sort === 'endDate'} onClick={() => { setSort('endDate'); setOpenMenu(null) }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-paper">Fecha de cierre</button></div>}</div>
      </div>
    </header>
    <div className="flex min-h-[52px] flex-wrap items-center gap-1 border-b border-line bg-surface px-7 py-2" role="group" aria-label="Vista de convocatorias">
      {([['all', 'Todas'], ['reported', 'Con denuncias'], ['closing', 'Vencen esta semana']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={view === value} onClick={() => { setView(value); setSelectedIds([]) }} className={`rounded-lg px-3 py-2 text-sm font-semibold ${view === value ? 'bg-ink text-white' : 'text-faint hover:bg-paper'}`}>{label}</button>)}
      <button type="button" onClick={() => { setSaveName(''); setSaveError(null); setSaveOpen(true); setOpenMenu(null) }} className="focus-ring rounded-lg px-3 py-2 text-sm font-semibold text-faint hover:bg-paper">+ Vista guardada</button>
      {savedViews.length > 0 && <div className="relative"><button type="button" aria-expanded={openMenu === 'savedViews'} onClick={() => setOpenMenu(openMenu === 'savedViews' ? null : 'savedViews')} className="focus-ring rounded-lg px-3 py-2 text-sm font-semibold text-brand-deep hover:bg-brand-soft">Vistas guardadas ({savedViews.length})</button>{openMenu === 'savedViews' && <div className="absolute left-0 top-11 z-20 w-64 rounded-xl border border-line bg-surface p-2 shadow-xl"><p className="px-2 py-1 text-xs font-bold uppercase text-faint">En este navegador</p>{savedViews.map((saved) => <div key={saved.id} className="flex items-center gap-1 rounded-lg hover:bg-paper"><button type="button" onClick={() => applySavedView(saved)} className="focus-ring min-w-0 flex-1 truncate px-3 py-2 text-left text-sm font-semibold" title={`Aplicar ${saved.name}`}>{saved.name}</button><button type="button" aria-label={`Eliminar vista ${saved.name}`} onClick={() => deleteSavedView(saved)} className="focus-ring rounded-lg px-2 py-1 text-lg text-faint hover:bg-danger-soft hover:text-danger-text">×</button></div>)}</div>}</div>}
      <div className="ml-auto flex flex-wrap gap-2">{status !== 'all' && <button type="button" onClick={() => changeStatus('all')} className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand-deep">Estado: {statusLabel} ×</button>}{department !== 'all' && <button type="button" onClick={() => setDepartment('all')} className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand-deep">Depto: {department} ×</button>}{(view !== 'all' || search || department !== 'all') && <span className="self-center text-xs text-faint">Vista de esta página</span>}</div>
    </div>
    {selected.length > 0 && <div className="flex min-h-[52px] flex-wrap items-center gap-4 border-b border-brand/20 bg-brand-soft px-7 py-2 text-sm text-brand-deep"><span className="flex size-5 items-center justify-center rounded bg-brand text-xs text-white">✓</span><strong>{selected.length} seleccionada{selected.length === 1 ? '' : 's'}</strong><div className="ml-auto flex gap-2"><div className="relative"><button type="button" aria-expanded={openMenu === 'status'} onClick={() => setOpenMenu(openMenu === 'status' ? null : 'status')} className="focus-ring rounded-lg border border-brand/30 bg-surface px-3 py-2 font-semibold">Cambiar estado</button>{openMenu === 'status' && <div className="absolute right-0 top-11 z-20 w-52 rounded-xl border border-line bg-surface p-2 text-ink shadow-xl">{selected.every((item) => item.status === 'published') ? <button type="button" onClick={() => { setBulkOpen(true); setOpenMenu(null) }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-danger-text hover:bg-danger-soft">Dar de baja…</button> : <p className="px-2 py-2 text-xs text-faint">Solo se puede dar de baja convocatorias publicadas.</p>}</div>}</div><button type="button" disabled={selected.some((item) => item.status !== 'published')} onClick={() => setBulkOpen(true)} className="focus-ring rounded-lg border border-danger/30 bg-surface px-3 py-2 font-semibold text-danger-text disabled:opacity-40">Dar de baja</button><button type="button" onClick={exportCsv} className="focus-ring rounded-lg border border-brand/30 bg-surface px-3 py-2 font-semibold">Exportar CSV</button></div></div>}
    {bulkOpen && <form onSubmit={(event) => { event.preventDefault(); void removeSelected() }} className="flex flex-wrap items-end gap-3 border-b border-line bg-surface px-7 py-4"><label className="grid min-w-64 flex-1 gap-1 text-sm font-semibold">Motivo de la baja (lo verá el gestor)<textarea value={bulkReason} onChange={(event) => setBulkReason(event.target.value)} required maxLength={500} rows={2} className="focus-ring rounded-lg border border-line p-2 font-normal" /></label><button type="submit" disabled={bulkSaving || !bulkReason.trim()} className="focus-ring rounded-lg bg-danger px-4 py-2 font-semibold text-white disabled:opacity-50">{bulkSaving ? 'Procesando…' : 'Confirmar bajas'}</button><button type="button" onClick={() => setBulkOpen(false)} className="focus-ring rounded-lg border border-line px-4 py-2">Cancelar</button></form>}
    {saveOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"><form role="dialog" aria-modal="true" aria-labelledby="saved-view-title" onKeyDown={(event) => { if (event.key === 'Escape') setSaveOpen(false) }} onSubmit={saveCurrentView} className="grid w-full max-w-md gap-4 rounded-2xl border border-line bg-surface p-6 shadow-2xl"><div><h2 id="saved-view-title" className="font-display text-xl font-extrabold">Guardar vista de convocatorias</h2><p className="mt-1 text-sm text-muted">Disponible en este navegador.</p></div><label className="grid gap-2 text-sm font-semibold">Nombre de la vista<input autoFocus value={saveName} onChange={(event) => { setSaveName(event.target.value); setSaveError(null) }} required maxLength={40} placeholder="Ej. Publicadas en Cusco" className="focus-ring rounded-lg border border-line px-3 py-2 font-normal" /></label><div className="rounded-xl bg-paper p-4 text-sm text-muted"><p className="font-semibold text-ink">Se guardará</p><p className="mt-2">Estado: {status === 'all' ? 'Todos' : statusLabel} · Vista: {view === 'all' ? 'Todas' : view === 'reported' ? 'Con denuncias' : 'Vencen esta semana'}</p><p>Departamento: {department === 'all' ? 'Todos' : department} · Orden: {sort === 'title' ? 'Nombre' : 'Fecha de cierre'}</p><p>Búsqueda: {search.trim() || 'Sin búsqueda'}</p><p className="mt-2 text-xs">La búsqueda, el departamento y el orden se aplican a la página cargada.</p></div>{saveError && <Alert tone="error">{saveError}</Alert>}<div className="flex justify-end gap-2"><button type="button" onClick={() => setSaveOpen(false)} className="focus-ring rounded-lg border border-line px-4 py-2 text-sm font-semibold">Cancelar</button><button type="submit" disabled={!saveName.trim()} className="focus-ring rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Guardar vista</button></div></form></div>}
    {error && <div className="p-5"><Alert tone="error">{error}</Alert></div>}
    {notice && <div className="p-5"><Alert tone="success">{notice}</Alert></div>}
    {!result && !error && <AdminTableSkeleton />}
    {result && <div className="overflow-x-auto bg-surface"><table className="w-full min-w-[900px] border-collapse text-left text-sm">
      <thead className="border-b border-line text-xs font-bold text-faint"><tr><th className="w-14 px-7 py-3"><input type="checkbox" aria-label="Seleccionar página" checked={allVisibleSelected} onChange={(event) => setSelectedIds(event.target.checked ? visible.map((item) => item.id) : [])} className="size-[18px] accent-brand" /></th><th className="w-[29%] py-3">Convocatoria ↕</th><th className="w-[19%] px-3 py-3">Organización</th><th className="w-[16%] px-3 py-3">Estado</th><th className="w-[14%] px-3 py-3">Denuncias</th><th className="w-[11%] px-3 py-3">Cierra</th><th className="px-3 py-3"><span className="sr-only">Acciones</span></th></tr></thead>
      <tbody>{visible.length === 0 && <tr><td colSpan={7} className="px-7 py-12 text-center text-muted">No hay convocatorias para esta vista.</td></tr>}{visible.map((item) => <tr key={item.id} className={`border-b border-line hover:bg-paper/60 ${reports[item.id] ? 'bg-[#fcf9f4]' : ''} ${item.status === 'removed' ? 'opacity-65' : ''}`}>
        <td className="px-7 py-3"><input type="checkbox" aria-label={`Seleccionar ${item.title}`} checked={selectedIds.includes(item.id)} onChange={(event) => setSelectedIds((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} className="size-[18px] accent-brand" /></td>
        <td className="py-3"><div className="flex min-h-10 items-stretch gap-3"><span aria-hidden="true" className={`w-2 shrink-0 rounded-full ${item.status === 'removed' ? 'bg-neutral' : item.category === 'environment' ? 'bg-cat-ambiente' : item.category === 'culture' ? 'bg-[#8655e9]' : 'bg-info'}`} /><div className="min-w-0"><Link to={detailPath(item.id)} className="focus-ring font-bold text-ink hover:text-brand-deep hover:underline">{item.title}</Link><p className="font-mono text-xs text-faint">{item.id.slice(0, 8)}</p>{item.removal && <p className="mt-1 text-xs text-danger-text">Baja {item.removal.origin === 'admin' ? 'directa' : 'por denuncia'}: {item.removal.reason}</p>}</div></div></td>
        <td className="px-3 py-3">{item.organization.name}</td><td className="px-3 py-3"><OpportunityStatusBadge status={item.status} /></td>
        <td className={`px-3 py-3 ${reports[item.id] ? 'font-semibold text-danger-text' : 'text-faint'}`}>{reports[item.id] ? `${reports[item.id]} pend.` : '—'}</td>
        <td className="whitespace-nowrap px-3 py-3 font-mono text-faint" title={item.endDate ? formatDate(`${item.endDate}T12:00:00`) : undefined}>{item.endDate ? shortDate(item.endDate) : '—'}</td>
        <td className="px-3 py-3"><div className="flex items-center justify-end gap-1.5"><Link to={detailPath(item.id)} aria-label={`Ver detalle de ${item.title}`} title="Ver detalle" className="focus-ring flex size-8 items-center justify-center rounded-lg border border-line text-faint hover:text-brand-deep"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg></Link>{item.status === 'published' && <button type="button" aria-label={`Dar de baja ${item.title}`} title="Dar de baja" onClick={() => { setNotice(null); setRemovingId(item.id) }} className="focus-ring flex size-8 items-center justify-center rounded-lg border border-danger/20 text-danger-text hover:bg-danger-soft"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4"><path d="M4 21V4m0 1c3-3 5 2 8 0s5-1 6 0v12c-3-2-5 1-8 0s-4-1-6 0"/></svg></button>}<div className="relative"><button type="button" aria-label={`Más opciones de ${item.title}`} aria-expanded={openMenu === item.id} onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)} className="focus-ring flex size-8 items-center justify-center rounded-lg border border-line text-faint">⋮</button>{openMenu === item.id && <div className="absolute right-0 top-9 z-10 w-44 rounded-lg border border-line bg-surface p-1 shadow-xl"><Link to={detailPath(item.id)} className="block rounded px-3 py-2 text-sm hover:bg-paper">Ver detalle</Link>{item.status === 'published' && <button type="button" onClick={() => { setRemovingId(item.id); setOpenMenu(null) }} className="block w-full rounded px-3 py-2 text-left text-sm text-danger-text hover:bg-danger-soft">Dar de baja</button>}</div>}</div></div></td>
      </tr>)}</tbody></table>
      <AdminPagination page={page} pageSize={PAGE_SIZE} total={result.total} onPageChange={(next) => { setPage(next); setResult(null); setRemovingId(null); setSelectedIds([]); setError(null) }} />
    </div>}
    {removingId && result?.items.some((item) => item.id === removingId) && <RemovalForm opportunity={result.items.find((item) => item.id === removingId)!} onCancel={() => setRemovingId(null)} onDone={() => { const item = result.items.find((row) => row.id === removingId)!; setRemovingId(null); setNotice(`"${item.title}" fue dada de baja`); setReloadKey((key) => key + 1) }} />}
  </AdminShell>
}
