import { useState } from 'react'
import { Badge } from '@/shared/ui'
import { ORGANIZACIONES_MOCK } from '../model/admin-mock'
import { AdminShell } from './AdminShell'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function AdminOrganizacionesPage() {
  const [activeId, setActiveId] = useState(ORGANIZACIONES_MOCK[0]!.id)
  const activa = ORGANIZACIONES_MOCK.find((o) => o.id === activeId)!

  return (
    <AdminShell>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div>
          <div className="flex items-center justify-between">
            <h1 className="font-display text-3xl font-extrabold">Organizaciones</h1>
            <button type="button" className="focus-ring rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-deep">
              + Alta
            </button>
          </div>
          <input className="focus-ring mt-4 min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm" placeholder="Buscar…" />
          <div className="mt-3 grid gap-2">
            {ORGANIZACIONES_MOCK.map((org) => (
              <button
                key={org.id}
                type="button"
                onClick={() => setActiveId(org.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  org.id === activeId ? 'border-brand bg-brand-soft/40' : 'border-line bg-surface hover:bg-paper'
                } ${!org.activa ? 'opacity-60' : ''}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cat-educacion-soft font-display text-sm font-extrabold text-cat-educacion-text">
                  {initials(org.nombre)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{org.nombre}</p>
                  <p className="truncate text-sm text-muted">
                    {org.ubicacion} · {org.activa ? `${org.convocatorias} convocatoria${org.convocatorias === 1 ? '' : 's'}` : 'desactivada'}
                  </p>
                </div>
                <span className={`size-2.5 shrink-0 rounded-full ${org.activa ? 'bg-success' : 'bg-faint'}`} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-xl bg-cat-educacion-soft font-display text-xl font-extrabold text-cat-educacion-text">
                {initials(activa.nombre)}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-3xl font-extrabold">{activa.nombre}</h2>
                  <Badge tone={activa.activa ? 'success' : 'neutral'}>{activa.activa ? 'Activa' : 'Desactivada'}</Badge>
                </div>
                <p className="text-muted">Organización piloto · {activa.ubicacion} · alta el {activa.altaEl}</p>
              </div>
            </div>
            <button type="button" className="focus-ring rounded-md border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-paper">
              {activa.activa ? 'Desactivar' : 'Activar'}
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-3xl font-extrabold">{activa.convocatorias}</p>
              <p className="text-sm text-muted">convocatorias</p>
            </div>
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-3xl font-extrabold">{activa.postulantesRecibidos}</p>
              <p className="text-sm text-muted">postulantes recibidos</p>
            </div>
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-3xl font-extrabold text-danger-text">{activa.dadasDeBaja}</p>
              <p className="text-sm text-muted">dada de baja</p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-bold">Gestores</p>
                <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">+ Añadir</span>
              </div>
              <div className="mt-3 grid gap-3">
                {activa.gestores.length === 0 && <p className="text-sm text-muted">Sin gestores registrados.</p>}
                {activa.gestores.map((g) => (
                  <div key={g.email} className="flex items-center justify-between border-t border-line pt-3 first:border-t-0 first:pt-0">
                    <div>
                      <p className="font-semibold">{g.nombre}</p>
                      <p className="text-sm text-muted">{g.email}</p>
                    </div>
                    <Badge tone={g.estado === 'Activa' ? 'success' : 'warning'}>{g.estado}</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-lg font-bold">Convocatorias</p>
              <div className="mt-3 grid gap-3">
                {activa.convocatoriasList.length === 0 && <p className="text-sm text-muted">Sin convocatorias todavía.</p>}
                {activa.convocatoriasList.map((c) => (
                  <div key={c.titulo} className="flex items-center justify-between border-t border-line pt-3 first:border-t-0 first:pt-0">
                    <div className="flex items-center gap-2.5">
                      <span className={`h-7 w-1 rounded-full ${c.colorClass}`} />
                      <div>
                        <p className="font-semibold">{c.titulo}</p>
                        <p className="text-xs text-muted">{c.codigo}</p>
                      </div>
                    </div>
                    <Badge tone={c.tone}>{c.estado}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
