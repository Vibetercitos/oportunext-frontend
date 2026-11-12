import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { Alert, Badge, PageSpinner } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { type AdminOrganization, formatDate, initials } from '../model/admin'
import { AdminShell } from './AdminShell'

function CreateOrganizationForm({ onCreated, onCancel }: { onCreated: (id: string) => void; onCancel: () => void }) {
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setError(null)
    try {
      const created = await adminApi.createOrganization(
        String(form.get('name') ?? '').trim(),
        String(form.get('managerEmail') ?? '').trim(),
      )
      onCreated(created.id)
    } catch (caught) {
      setError(describeError(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 rounded-xl border border-line bg-surface p-4">
      <p className="font-display text-lg font-bold">Alta de organización piloto</p>
      <label className="grid gap-1 text-sm font-semibold">
        Nombre de la organización
        <input name="name" required maxLength={150} className="focus-ring min-h-11 rounded-md border border-line px-3 font-normal" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Correo del gestor
        <input name="managerEmail" type="email" required className="focus-ring min-h-11 rounded-md border border-line px-3 font-normal" />
      </label>
      <p className="text-xs text-muted">El gestor recibe un correo para crear su contraseña.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex gap-2">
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
  const [activeId, setActiveId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  const load = useCallback(async (selectId?: string) => {
    try {
      const page = await adminApi.listOrganizations()
      setOrganizations(page.items)
      setActiveId((current) => selectId ?? current ?? page.items[0]?.id ?? null)
    } catch (caught) {
      setError(describeError(caught))
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    adminApi
      .listOrganizations()
      .then((page) => {
        if (cancelled) return
        setOrganizations(page.items)
        setActiveId((current) => current ?? page.items[0]?.id ?? null)
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function toggleStatus(organization: AdminOrganization) {
    setUpdating(true)
    setNotice(null)
    setError(null)
    try {
      const change = await adminApi.setOrganizationStatus(organization.id, !organization.isActive)
      setOrganizations((current) => current?.map((o) => (o.id === change.id ? { ...o, isActive: change.isActive } : o)) ?? null)
      setNotice(change.isActive ? 'Organización activada' : 'Organización desactivada: sus gestores ya no pueden iniciar sesión')
    } catch (caught) {
      setError(describeError(caught))
    } finally {
      setUpdating(false)
    }
  }

  const visible = (organizations ?? []).filter((o) => o.name.toLowerCase().includes(search.trim().toLowerCase()))
  const active = organizations?.find((o) => o.id === activeId) ?? null

  return (
    <AdminShell>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div>
          <div className="flex items-center justify-between">
            <h1 className="font-display text-3xl font-extrabold">Organizaciones</h1>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="focus-ring rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-deep"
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
                void load(id)
              }}
            />
          )}
          <input
            aria-label="Buscar organización"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="focus-ring mt-4 min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm"
            placeholder="Buscar…"
          />
          {!organizations && !error && <PageSpinner label="Cargando organizaciones…" />}
          <ul className="mt-3 grid gap-2" aria-label="Organizaciones">
            {organizations && visible.length === 0 && <li className="text-sm text-muted">No hay organizaciones.</li>}
            {visible.map((org) => (
              <li key={org.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(org.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                    org.id === activeId ? 'border-brand bg-brand-soft/40' : 'border-line bg-surface hover:bg-paper'
                  } ${!org.isActive ? 'opacity-60' : ''}`}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cat-educacion-soft font-display text-sm font-extrabold text-cat-educacion-text">
                    {initials(org.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{org.name}</p>
                    <p className="truncate text-sm text-muted">{org.isActive ? 'Activa' : 'Desactivada'} · alta el {formatDate(org.createdAt)}</p>
                  </div>
                  <span className={`size-2.5 shrink-0 rounded-full ${org.isActive ? 'bg-success' : 'bg-faint'}`} />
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
                  <span className="flex size-14 items-center justify-center rounded-xl bg-cat-educacion-soft font-display text-xl font-extrabold text-cat-educacion-text">
                    {initials(active.name)}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-3xl font-extrabold">{active.name}</h2>
                      <Badge tone={active.isActive ? 'success' : 'neutral'}>{active.isActive ? 'Activa' : 'Desactivada'}</Badge>
                    </div>
                    <p className="text-muted">Organización piloto · alta el {formatDate(active.createdAt)}</p>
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
                  {active.isActive ? 'Desactivar organización' : 'Activar organización'}
                </button>
              </div>

              {!active.isActive && (
                <p className="text-sm text-muted">
                  Mientras esté desactivada, sus gestores no pueden iniciar sesión y sus convocatorias no aparecen en la búsqueda ni en el mapa.
                </p>
              )}

              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="font-display text-lg font-bold">Gestores</p>
                <ul className="mt-3 grid gap-3">
                  {active.managers.length === 0 && <li className="text-sm text-muted">Sin gestores registrados.</li>}
                  {active.managers.map((manager) => (
                    <li key={manager.id} className="flex items-center justify-between border-t border-line pt-3 first:border-t-0 first:pt-0">
                      <p className="font-semibold">{manager.email}</p>
                      <Badge tone="info">Gestor</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
