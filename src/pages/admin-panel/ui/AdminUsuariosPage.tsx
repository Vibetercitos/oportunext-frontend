import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Badge, PageSpinner } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { type AdminUser, type AuditEvent, formatDate, initials, type ListableRole, ROLE_LABEL } from '../model/admin'
import { AdminShell } from './AdminShell'

type Filter = 'all' | ListableRole

const AUDIT_PAGE_SIZE = 10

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
    <div className="rounded-xl border border-line bg-surface p-5">
      <p className="font-display text-lg font-bold">Registro de auditoría</p>
      {error && <Alert tone="error">{error}</Alert>}
      {!loading && !error && events.length === 0 && <p className="mt-3 text-sm text-muted">Sin eventos registrados.</p>}
      <ul className="mt-3 grid gap-3" aria-label="Registro de auditoría">
        {events.map((event) => (
          <li key={event.id} className="flex items-center gap-3 border-t border-line pt-3 text-sm first:border-t-0 first:pt-0">
            <span className={`size-2 shrink-0 rounded-full ${event.outcome === 'denied' ? 'bg-danger' : 'bg-success'}`} />
            <p>
              <span className="font-semibold">{event.action}</span> · {event.resourceType} · <span className="text-muted">{event.outcome}</span> ·{' '}
              <span className="font-mono text-muted">{formatDate(event.occurredAt)}</span>
            </p>
          </li>
        ))}
      </ul>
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
  const [activeId, setActiveId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    let cancelled = false
    adminApi
      .listUsers(filter === 'all' ? undefined : filter)
      .then((page) => {
        if (cancelled) return
        setUsers(page.items)
        setActiveId(page.items[0]?.id ?? null)
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [filter])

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

  const visible = (users ?? []).filter((u) => u.email.toLowerCase().includes(search.trim().toLowerCase()))
  const active = users?.find((u) => u.id === activeId) ?? null

  return (
    <AdminShell>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Usuarios</h1>
          <div className="mt-4 inline-flex rounded-full border border-line bg-surface p-1 text-sm" role="group" aria-label="Filtrar por rol">
            {([
              ['all', 'Todos'],
              ['volunteer', 'Voluntarios'],
              ['manager', 'Gestores'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition ${filter === value ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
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
            placeholder="Buscar por correo…"
          />
          {!users && !error && <PageSpinner label="Cargando usuarios…" />}
          <ul className="mt-3 grid gap-2" aria-label="Usuarios">
            {users && visible.length === 0 && <li className="text-sm text-muted">No hay usuarios.</li>}
            {visible.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(u.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                    u.id === activeId ? 'border-brand bg-brand-soft/40' : 'border-line bg-surface hover:bg-paper'
                  } ${!u.isActive ? 'opacity-60' : ''}`}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cat-educacion-soft font-display text-sm font-extrabold text-cat-educacion-text">
                    {initials(u.email)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{u.email}</p>
                    <p className="truncate text-sm text-muted">
                      {ROLE_LABEL[u.role]}
                      {u.organization ? ` · ${u.organization.name}` : ''}
                    </p>
                  </div>
                  <span className={`size-2.5 shrink-0 rounded-full ${u.isActive ? 'bg-success' : 'bg-faint'}`} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid content-start gap-4">
          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
          {active && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex size-16 items-center justify-center rounded-full bg-cat-educacion-soft font-display text-xl font-extrabold text-cat-educacion-text">
                    {initials(active.email)}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-extrabold">{active.email}</h2>
                      <Badge tone="info">{ROLE_LABEL[active.role]}</Badge>
                      <Badge tone={active.isActive ? 'success' : 'neutral'}>{active.isActive ? 'Activa' : 'Desactivada'}</Badge>
                    </div>
                    <p className="text-muted">Se unió el {formatDate(active.createdAt)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => void toggleStatus(active)}
                  className={`focus-ring rounded-md border px-4 py-2.5 text-sm font-semibold disabled:opacity-60 ${
                    active.isActive ? 'border-danger text-danger-text hover:bg-danger-soft' : 'border-line bg-surface hover:bg-paper'
                  }`}
                >
                  {active.isActive ? 'Desactivar cuenta' : 'Activar cuenta'}
                </button>
              </div>

              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="font-display text-lg font-bold">Cuenta</p>
                <dl className="mt-3 grid gap-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted">Rol</dt>
                    <dd className="font-semibold">{ROLE_LABEL[active.role]}</dd>
                  </div>
                  {active.organization && (
                    <div className="flex justify-between border-t border-line pt-3">
                      <dt className="text-muted">Organización</dt>
                      <dd className="font-semibold">{active.organization.name}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <AuditLog key={active.id} userId={active.id} />
            </>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
