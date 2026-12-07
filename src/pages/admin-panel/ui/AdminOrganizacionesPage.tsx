import { type FormEvent, useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Badge } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { type AdminOrganization, type AdminOrganizationOverview, formatDate, initials } from '../model/admin'
import { AdminPagination } from './AdminPagination'
import { AdminShell } from './AdminShell'
import { AdminListSkeleton, AdminOverviewSkeleton, AdminSplitDetailSkeleton } from './AdminSkeleton'

const PAGE_SIZE = 10

function CreateOrganizationForm({ onCreated, onCancel }: { onCreated: (id: string) => void; onCancel: () => void }) {
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (field: string) => String(form.get(field) ?? '').trim()
    setSaving(true)
    setError(null)
    try {
      const created = await adminApi.createOrganization({
        name: text('name'),
        managerEmail: text('managerEmail'),
        managerFirstName: text('managerFirstName'),
        managerLastName: text('managerLastName'),
      })
      onCreated(created.id)
    } catch (caught) {
      setError(describeError(caught))
    }
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="mt-4 grid min-w-0 gap-3 rounded-xl border border-line bg-surface p-4">
      <p className="font-display text-lg font-bold">Alta de organización piloto</p>
      <label className="grid min-w-0 gap-1 text-sm font-semibold">
        Nombre de la organización
        <input name="name" required maxLength={150} className="focus-ring min-h-11 w-full min-w-0 rounded-md border border-line px-3 font-normal" />
      </label>
      <div className="grid min-w-0 gap-3">
        <label className="grid min-w-0 gap-1 text-sm font-semibold">
          Nombres del gestor
          <input name="managerFirstName" required minLength={2} maxLength={80} autoComplete="off" className="focus-ring min-h-11 w-full min-w-0 rounded-md border border-line px-3 font-normal" />
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">
          Apellidos del gestor
          <input name="managerLastName" required minLength={2} maxLength={80} autoComplete="off" className="focus-ring min-h-11 w-full min-w-0 rounded-md border border-line px-3 font-normal" />
        </label>
      </div>
      <label className="grid min-w-0 gap-1 text-sm font-semibold">
        Correo del gestor
        <input name="managerEmail" type="email" required className="focus-ring min-h-11 w-full min-w-0 rounded-md border border-line px-3 font-normal" />
      </label>
      <p className="text-xs text-muted">El gestor recibe un correo para crear su contraseña.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className="focus-ring rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-deep disabled:opacity-60">
          {saving ? 'Creando…' : 'Crear organización'}
        </button>
        <button type="button" onClick={onCancel} className="focus-ring rounded-md border border-line px-4 py-2 text-sm font-semibold hover:bg-paper">
          Cancelar
        </button>
      </div>
    </form>
  )
}

export function AdminOrganizacionesPage() {
  const [organizations, setOrganizations] = useState<AdminOrganization[] | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overview, setOverview] = useState<AdminOrganizationOverview | null>(null)
  const [overviewFinishedId, setOverviewFinishedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  async function load(selectId?: string, pageNumber = page) {
    let result: Awaited<ReturnType<typeof adminApi.listOrganizations>>
    try {
      result = await adminApi.listOrganizations(pageNumber, PAGE_SIZE)
    } catch (caught) {
      setError(describeError(caught))
      return
    }
    setOrganizations(result.items)
    setTotal(result.total)
    setActiveId((current) => selectId ?? current ?? result.items[0]?.id ?? null)
  }

  useEffect(() => {
    let cancelled = false
    adminApi
      .listOrganizations(page, PAGE_SIZE)
      .then((result) => {
        if (cancelled) return
        setOrganizations(result.items)
        setTotal(result.total)
        setActiveId((current) => result.items.some((item) => item.id === current) ? current : result.items[0]?.id ?? null)
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [page])

  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    adminApi.getOrganizationOverview(activeId).then((value) => { if (!cancelled) setOverview(value) }).catch(() => { if (!cancelled) setOverview(null) }).finally(() => { if (!cancelled) setOverviewFinishedId(activeId) })
    return () => { cancelled = true }
  }, [activeId])

  async function toggleStatus(organization: AdminOrganization) {
    setUpdating(true)
    setNotice(null)
    setError(null)
    let change: Awaited<ReturnType<typeof adminApi.setOrganizationStatus>>
    try {
      change = await adminApi.setOrganizationStatus(organization.id, !organization.isActive)
    } catch (caught) {
      setError(describeError(caught))
      setUpdating(false)
      return
    }
    setOrganizations((current) => current?.map((o) => (o.id === change.id ? { ...o, isActive: change.isActive } : o)) ?? null)
    setNotice(change.isActive ? 'Organización activada' : 'Organización desactivada: sus gestores ya no pueden iniciar sesión')
    setUpdating(false)
  }

  const visible = (organizations ?? []).filter((o) => o.name.toLowerCase().includes(search.trim().toLowerCase()))
  const active = organizations?.find((o) => o.id === activeId) ?? null
  const overviewLoading = Boolean(activeId && overviewFinishedId !== activeId)

  return (
    <AdminShell wide>
      <div className="admin-split min-h-dvh">
        <div data-testid="admin-organizations-list" className="min-w-0 overflow-hidden border-r border-line bg-surface p-5 lg:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-3xl font-extrabold">Organizaciones</h1>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="focus-ring rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-deep"
            >
              + Alta
            </button>
          </div>
          {creating && (
            <CreateOrganizationForm
              onCancel={() => setCreating(false)}
              onCreated={(id) => {
                setCreating(false)
                setNotice('Organización creada')
                setPage(1)
                void load(id, 1)
              }}
            />
          )}
          <input
            aria-label="Buscar organización"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="focus-ring mt-4 min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm"
            placeholder="Buscar en esta página…"
          />
          {!organizations && !error && <AdminListSkeleton label="Cargando organizaciones…" />}
          <ul className="mt-3 flex min-w-0 flex-col gap-2" aria-label="Organizaciones">
            {organizations && visible.length === 0 && <li className="text-sm text-muted">No hay organizaciones.</li>}
            {visible.map((org, index) => (
              <li key={org.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveId(org.id)}
                  className={`flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition ${
                    org.id === activeId ? 'border-line bg-surface shadow-soft' : 'border-transparent bg-surface hover:bg-paper'
                  } ${!org.isActive ? 'opacity-60' : ''}`}
                >
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg font-display text-sm font-extrabold ${['bg-cat-educacion-soft text-cat-educacion-text', 'bg-cat-ambiente-soft text-cat-ambiente-text', 'bg-cat-cultura-soft text-cat-cultura-text'][index % 3]}`}>
                    {initials(org.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{org.name}</p>
                    <p className="truncate text-sm text-muted">{org.isActive ? [org.district, org.department].filter(Boolean).join(', ') || 'Sin ubicación' : 'Desactivada'}{org.isActive && org.opportunityCount !== undefined ? ` · ${org.opportunityCount} convocatoria${org.opportunityCount === 1 ? '' : 's'}` : ''}</p>
                  </div>
                  <span className={`size-2.5 shrink-0 rounded-full ${org.isActive ? 'bg-success' : 'bg-faint'}`} />
                </button>
              </li>
            ))}
          </ul>
          {organizations && <div className="mt-5 overflow-hidden rounded-xl border border-line"><AdminPagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={(next) => { setPage(next); setOrganizations(null); setActiveId(null); setSearch(''); setError(null) }} /></div>}
        </div>

        <div data-testid="admin-organizations-detail" className="grid min-w-0 content-start gap-5 p-5 lg:p-8">
          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
          {!organizations && !error && <AdminSplitDetailSkeleton label="Cargando detalle de organización…" organization />}
          {active && (
            <>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex size-14 items-center justify-center rounded-xl bg-cat-educacion-soft font-display text-xl font-extrabold text-cat-educacion-text">
                    {initials(active.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="min-w-0 truncate font-display text-3xl font-extrabold">{active.name}</h2>
                      <Badge tone={active.isActive ? 'success' : 'neutral'} className="rounded-md text-sm">{active.isActive ? 'Activa' : 'Desactivada'}</Badge>
                    </div>
                    <p className="text-muted">Organización piloto{overview?.id === active.id && overview.department ? ` · ${overview.district ? `${overview.district}, ` : ''}${overview.department}` : ''} · alta el {formatDate(active.createdAt)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => void toggleStatus(active)}
                  className={`focus-ring shrink-0 rounded-lg border bg-surface px-4 py-2.5 text-sm font-semibold disabled:opacity-60 ${
                    active.isActive ? 'border-danger text-danger-text hover:bg-danger-soft' : 'border-line bg-surface hover:bg-paper'
                  }`}
                >
                  {active.isActive ? 'Desactivar' : 'Activar'}
                </button>
              </div>

              {!active.isActive && (
                <p className="text-sm text-muted">
                  Mientras esté desactivada, sus gestores no pueden iniciar sesión y sus convocatorias no aparecen en la búsqueda ni en el mapa.
                </p>
              )}

              {overviewLoading && overview?.id !== active.id && <AdminOverviewSkeleton label="Cargando datos de organización…" organization />}
              {!overviewLoading && overview?.id === active.id && <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-line bg-surface p-6"><p className="font-display text-3xl font-extrabold">{overview.opportunityCount}</p><p className="text-sm text-muted">convocatorias</p></div>
                <div className="rounded-2xl border border-line bg-surface p-6"><p className="font-display text-3xl font-extrabold">{overview.applicationCount}</p><p className="text-sm text-muted">postulaciones recibidas</p></div>
                <div className="rounded-2xl border border-line bg-surface p-6"><p className="font-display text-3xl font-extrabold text-danger-text">{overview.removedCount}</p><p className="text-sm text-muted">dadas de baja</p></div>
              </div>}

              {!overviewLoading && <div className="admin-detail-pair">
              <div className="min-w-0 rounded-2xl border border-line bg-surface p-6">
                <p className="font-display text-lg font-bold">Gestores</p>
                <p className="mt-1 text-sm text-muted">{active.managers.length} gestor{active.managers.length === 1 ? '' : 'es'} vinculado{active.managers.length === 1 ? '' : 's'}</p>
                <ul className="mt-3 grid gap-3">
                  {active.managers.length === 0 && <li className="text-sm text-muted">Sin gestores registrados.</li>}
                  {active.managers.map((manager) => (
                    <li key={manager.id} className="flex min-w-0 items-center justify-between gap-3 border-t border-line pt-3 first:border-t-0 first:pt-0">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cat-alimentacion-soft font-semibold text-cat-alimentacion-text">{initials(manager.displayName ?? manager.email)}</span>
                      <div className="min-w-0 flex-1"><p className="truncate font-semibold">{manager.displayName ?? manager.email}</p>{manager.displayName && <p className="truncate text-xs text-muted">{manager.email}</p>}</div>
                      <Badge tone={manager.pending ? 'warning' : manager.isActive === false ? 'neutral' : 'success'} dot={false} className="shrink-0 rounded-md">{manager.pending ? 'Pendiente' : manager.isActive === false ? 'Desactivada' : 'Activa'}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
              {overview?.id === active.id && <div className="min-w-0 rounded-2xl border border-line bg-surface p-6"><p className="font-display text-lg font-bold">Convocatorias</p><ul className="mt-3 divide-y divide-line">{overview.opportunities.length === 0 && <li className="py-3 text-sm text-muted">No hay convocatorias.</li>}{overview.opportunities.map((item) => <li key={item.id} className="flex min-w-0 items-center justify-between gap-3 py-3 text-sm"><div className="flex min-w-0 items-center gap-3"><span className={`h-8 w-1.5 shrink-0 rounded-full ${item.status === 'published' ? 'bg-cat-educacion' : item.status === 'removed' ? 'bg-neutral' : 'bg-cat-ambiente'}`} /><div className="min-w-0"><p className="truncate font-semibold">{item.title}</p><p className="font-mono text-xs text-faint">{item.id.slice(0, 8)}</p></div></div><Badge tone={item.status === 'published' ? 'success' : item.status === 'removed' ? 'danger' : 'neutral'} dot={false} className="shrink-0 rounded-md">{item.status === 'published' ? 'Publicada' : item.status === 'removed' ? 'Baja' : item.status === 'draft' ? 'Borrador' : 'Cerrada'}</Badge></li>)}</ul></div>}
              </div>}
            </>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
