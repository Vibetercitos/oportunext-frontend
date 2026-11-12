import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Badge } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { type AdminUser, type AdminUserOverview, type AuditEvent, auditActionLabel, formatDate, formatDateTime, initials, type ListableRole, ROLE_LABEL } from '../model/admin'
import { AdminPagination } from './AdminPagination'
import { AdminShell } from './AdminShell'
import { AdminAuditSkeleton, AdminListSkeleton, AdminOverviewSkeleton, AdminSplitDetailSkeleton } from './AdminSkeleton'

type Filter = 'all' | ListableRole

const AUDIT_PAGE_SIZE = 10
const PAGE_SIZE = 10

function AuditLog({ userId }: { userId: string }) {
  const [events, setEvents] = useState<AuditEvent[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loadedPage, setLoadedPage] = useState(0)
  const loading = loadedPage < page && !error

  useEffect(() => {
    let cancelled = false
    adminApi
      .listUserAudit(userId, page, AUDIT_PAGE_SIZE)
      .then((result) => {
        if (cancelled) return
        setEvents((current) => (page === 1 ? result.items : [...current, ...result.items]))
        setTotal(result.total)
        setLoadedPage(page)
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [userId, page])

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <p className="font-display text-lg font-bold">Registro de auditoría {total > 0 && <span className="ml-2 rounded-lg bg-paper px-2 py-1 font-mono text-xs text-faint">{total}</span>}</p>
      {error && <Alert tone="error">{error}</Alert>}
      {!loading && !error && events.length === 0 && <p className="mt-3 text-sm text-muted">Sin eventos registrados.</p>}
      <ul className="mt-3 divide-y divide-line" aria-label="Registro de auditoría">
        {events.map((event) => (
          <li key={event.id} className="flex items-center gap-3 py-3 text-sm">
            <span className={`size-2 shrink-0 rounded-full ${event.outcome === 'denied' ? 'bg-danger' : 'bg-success'}`} />
            <p>
              <span className="font-semibold">{auditActionLabel(event.action)}</span> <span className="text-muted">({event.action}) · {event.resourceType} · {event.outcome === 'denied' ? 'denegado' : 'permitido'} · {event.actorRole ? `${event.actorRole === 'admin' ? 'Administrador' : event.actorRole === 'manager' ? 'Gestor' : 'Voluntario'} ${event.actorId?.slice(0, 8) ?? ''}` : 'Sistema'} · </span>
              <span className="font-mono text-faint">{formatDateTime(event.occurredAt)}</span>
            </p>
          </li>
        ))}
      </ul>
      {loading && <AdminAuditSkeleton />}
      {events.length < total && (
        <button
          type="button"
          disabled={loading}
          onClick={() => setPage((current) => current + 1)}
          className="focus-ring mt-3 rounded-md border border-line px-3 py-1.5 text-sm font-semibold hover:bg-paper disabled:opacity-60"
        >
          Ver más
        </button>
      )}
    </div>
  )
}

export function AdminUsuariosPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overview, setOverview] = useState<AdminUserOverview | null>(null)
  const [overviewFinishedId, setOverviewFinishedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    let cancelled = false
    adminApi
      .listUsers(filter === 'all' ? undefined : filter, page, PAGE_SIZE)
      .then((result) => {
        if (cancelled) return
        setUsers(result.items)
        setTotal(result.total)
        setActiveId(result.items[0]?.id ?? null)
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [filter, page])

  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    adminApi.getUserOverview(activeId).then((value) => { if (!cancelled) setOverview(value) }).catch(() => { if (!cancelled) setOverview(null) }).finally(() => { if (!cancelled) setOverviewFinishedId(activeId) })
    return () => { cancelled = true }
  }, [activeId])

  async function toggleStatus(user: AdminUser) {
    setUpdating(true)
    setNotice(null)
    setError(null)
    try {
      const change = await adminApi.setUserStatus(user.id, !user.isActive)
      setUsers((current) => current?.map((u) => (u.id === change.id ? { ...u, isActive: change.isActive } : u)) ?? null)
      setNotice(change.isActive ? 'Cuenta activada' : 'Cuenta desactivada: ya no puede iniciar sesión')
    } catch (caught) {
      setError(describeError(caught))
    } finally {
      setUpdating(false)
    }
  }

  const visible = (users ?? []).filter((u) => `${u.displayName ?? ''} ${u.email}`.toLowerCase().includes(search.trim().toLowerCase()))
  const active = users?.find((u) => u.id === activeId) ?? null
  const overviewLoading = Boolean(activeId && overviewFinishedId !== activeId)
  const selectedOverview = overview?.id === activeId ? overview : null

  return (
    <AdminShell wide>
      <div className="admin-split min-h-dvh">
        <div data-testid="admin-users-list" className="min-w-0 overflow-hidden border-r border-line bg-surface p-5 lg:p-6">
          <h1 className="font-display text-3xl font-extrabold">Usuarios</h1>
          <div className="mt-4 flex rounded-xl border border-line bg-surface p-1 text-sm" role="group" aria-label="Filtrar por rol">
            {([
              ['all', 'Todos'],
              ['volunteer', 'Voluntarios'],
              ['manager', 'Gestores'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => { setFilter(value); setPage(1); setUsers(null); setActiveId(null); setSearch(''); setError(null) }}
                className={`flex-1 rounded-lg px-2 py-2 font-semibold transition ${filter === value ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            aria-label="Buscar usuario"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="focus-ring mt-3 min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm"
            placeholder="Buscar nombre o correo en esta página…"
          />
          {!users && !error && <AdminListSkeleton label="Cargando usuarios…" roundAvatar />}
          <ul className="mt-3 flex min-w-0 flex-col gap-2" aria-label="Usuarios">
            {users && visible.length === 0 && <li className="text-sm text-muted">No hay usuarios.</li>}
            {visible.map((u) => (
              <li key={u.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveId(u.id)}
                  className={`flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition ${
                    u.id === activeId ? 'border-line bg-surface shadow-soft' : 'border-transparent bg-surface hover:bg-paper'
                  } ${!u.isActive ? 'opacity-60' : ''}`}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cat-educacion-soft font-display text-sm font-extrabold text-cat-educacion-text">
                    {initials(u.displayName ?? u.email)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{u.displayName ?? u.email}</p>
                    <p className="truncate text-sm text-muted">
                      {ROLE_LABEL[u.role]}
                      {u.organization ? ` · ${u.organization.name}` : u.department ? ` · ${u.department}` : ''}
                    </p>
                  </div>
                  <span className={`size-2.5 shrink-0 rounded-full ${u.isActive ? 'bg-success' : 'bg-faint'}`} />
                </button>
              </li>
            ))}
          </ul>
          {users && <div className="mt-5 overflow-hidden rounded-xl border border-line"><AdminPagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={(next) => { setPage(next); setUsers(null); setActiveId(null); setSearch(''); setError(null) }} /></div>}
        </div>

        <div data-testid="admin-users-detail" className="grid min-w-0 content-start gap-5 p-5 lg:p-8">
          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
          {!users && !error && <AdminSplitDetailSkeleton label="Cargando detalle de usuario…" />}
          {active && (
            <>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex size-16 items-center justify-center rounded-full bg-cat-educacion-soft font-display text-xl font-extrabold text-cat-educacion-text">
                    {initials(selectedOverview?.displayName ?? active.displayName ?? active.email)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="min-w-0 truncate font-display text-3xl font-extrabold">{selectedOverview?.displayName ?? active.displayName ?? active.email}</h2>
                      <Badge tone="info" dot={false} className="rounded-md text-sm">{ROLE_LABEL[active.role]}</Badge>
                      <Badge tone={active.isActive ? 'success' : 'neutral'} className="rounded-md text-sm">{active.isActive ? 'Activa' : 'Desactivada'}</Badge>
                    </div>
                    <p className="truncate text-muted">{active.email}{(selectedOverview?.department ?? active.department) ? ` · ${(selectedOverview?.district ?? active.district) ? `${selectedOverview?.district ?? active.district}, ` : ''}${selectedOverview?.department ?? active.department}` : ''} · se unió el {formatDate(active.createdAt)}</p>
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
                  {active.isActive ? 'Desactivar cuenta' : 'Activar cuenta'}
                </button>
              </div>

              {overviewLoading && overview?.id !== active.id && <AdminOverviewSkeleton label="Cargando datos de usuario…" />}
              {!overviewLoading && <div className="admin-detail-pair">
              <div data-testid="admin-account-card" className="min-w-0 rounded-2xl border border-line bg-surface p-6">
                <p className="font-display text-lg font-bold">Cuenta</p>
                <dl className="mt-5 grid text-sm">
                  <div className="flex justify-between gap-3 py-3">
                    <dt className="text-muted">Rol</dt>
                    <dd className="font-semibold">{ROLE_LABEL[active.role]}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-line py-3"><dt className="text-muted">Perfil</dt><dd className={selectedOverview?.hasProfile ? 'font-semibold text-success-text' : 'font-semibold text-muted'}>{selectedOverview ? (selectedOverview.hasProfile ? 'Completo' : 'Incompleto') : '—'}</dd></div>
                  {active.organization && (
                    <div className="flex justify-between gap-3 border-t border-line py-3">
                      <dt className="text-muted">Organización</dt>
                      <dd className="font-semibold">{active.organization.name}</dd>
                    </div>
                  )}
                  {selectedOverview && <>
                    <div className="flex justify-between gap-3 border-t border-line py-3"><dt className="text-muted">Ubicación</dt><dd className="text-right font-semibold">{[selectedOverview.district, selectedOverview.department].filter(Boolean).join(', ') || 'Sin registrar'}</dd></div>
                    <div className="flex justify-between gap-3 border-t border-line py-3"><dt className="text-muted">CV</dt><dd className="font-semibold">{selectedOverview.hasCv ? 'Cargado' : 'Sin cargar'}</dd></div>
                  </>}
                </dl>
              </div>

              {selectedOverview && <div data-testid="admin-activity-card" className="min-w-0 rounded-2xl border border-line bg-surface p-6">
                <p className="font-display text-lg font-bold">Actividad</p>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div><p className="font-display text-2xl font-extrabold">{selectedOverview.applicationCount}</p><p className="text-sm text-muted">postulaciones</p></div>
                  <div><p className="font-display text-2xl font-extrabold text-success">{selectedOverview.acceptedCount}</p><p className="text-sm text-muted">aceptadas</p></div>
                  <div><p className="font-display text-2xl font-extrabold">{selectedOverview.reportCount}</p><p className="text-sm text-muted">denuncias hechas</p></div>
                </div>
                {selectedOverview.lastApplication && <p className="mt-4 text-sm text-muted">Última actividad: postuló a «{selectedOverview.lastApplication.title}» el {formatDate(selectedOverview.lastApplication.createdAt)}.</p>}
              </div>}
              </div>}

              {!overviewLoading && <AuditLog key={active.id} userId={active.id} />}
            </>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
