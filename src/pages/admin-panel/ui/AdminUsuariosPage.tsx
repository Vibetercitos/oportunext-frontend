import { useState } from 'react'
import { Badge } from '@/shared/ui'
import { USUARIOS_MOCK } from '../model/admin-mock'
import { AdminShell } from './AdminShell'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

type Filtro = 'todos' | 'voluntarios' | 'gestores'

export function AdminUsuariosPage() {
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [activeId, setActiveId] = useState(USUARIOS_MOCK[0]!.id)
  const activo = USUARIOS_MOCK.find((u) => u.id === activeId)!

  const visibles = USUARIOS_MOCK.filter((u) => {
    if (filtro === 'voluntarios') return u.rol.startsWith('Voluntari')
    if (filtro === 'gestores') return u.rol.startsWith('Gestor')
    return true
  })

  return (
    <AdminShell>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Usuarios</h1>
          <div className="mt-4 inline-flex rounded-full border border-line bg-surface p-1 text-sm">
            {([
              ['todos', 'Todos'],
              ['voluntarios', 'Voluntarios'],
              ['gestores', 'Gestores'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFiltro(value)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition ${filtro === value ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <input className="focus-ring mt-3 min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm" placeholder="Buscar por nombre o correo…" />
          <div className="mt-3 grid gap-2">
            {visibles.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setActiveId(u.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  u.id === activeId ? 'border-brand bg-brand-soft/40' : 'border-line bg-surface hover:bg-paper'
                } ${!u.activa ? 'opacity-60' : ''}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cat-educacion-soft font-display text-sm font-extrabold text-cat-educacion-text">
                  {initials(u.nombre)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{u.nombre}</p>
                  <p className="truncate text-sm text-muted">{u.rol} · {u.ubicacion}</p>
                </div>
                <span className={`size-2.5 shrink-0 rounded-full ${u.activa ? 'bg-success' : 'bg-faint'}`} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex size-16 items-center justify-center rounded-full bg-cat-educacion-soft font-display text-xl font-extrabold text-cat-educacion-text">
                {initials(activo.nombre)}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-3xl font-extrabold">{activo.nombre}</h2>
                  <Badge tone="info">{activo.rol}</Badge>
                  <Badge tone={activo.activa ? 'success' : 'neutral'}>{activo.activa ? 'Activa' : 'Desactivada'}</Badge>
                </div>
                <p className="text-muted">
                  {activo.email} · {activo.ubicacion}
                  {activo.seUnioEl ? ` · se unió el ${activo.seUnioEl}` : ''}
                </p>
              </div>
            </div>
            <button type="button" className="focus-ring rounded-md border border-danger px-4 py-2.5 text-sm font-semibold text-danger-text hover:bg-danger-soft">
              Desactivar cuenta
            </button>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-lg font-bold">Cuenta</p>
              <dl className="mt-3 grid gap-3 text-sm">
                <div className="flex justify-between border-t border-line pt-3 first:border-t-0 first:pt-0">
                  <dt className="text-muted">Rol</dt>
                  <dd className="font-semibold">{activo.rol}</dd>
                </div>
                {activo.perfilCompleto !== undefined && (
                  <div className="flex justify-between border-t border-line pt-3">
                    <dt className="text-muted">Perfil</dt>
                    <dd className="font-semibold text-success-text">{activo.perfilCompleto ? 'Completo' : 'Incompleto'}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-3">
                  <dt className="text-muted">Ubicación</dt>
                  <dd className="font-semibold">{activo.ubicacion}</dd>
                </div>
                {activo.cv && (
                  <div className="flex justify-between border-t border-line pt-3">
                    <dt className="text-muted">CV</dt>
                    <dd className="font-semibold">{activo.cv}</dd>
                  </div>
                )}
              </dl>
            </div>

            {activo.postulaciones !== undefined && (
              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="font-display text-lg font-bold">Actividad</p>
                <div className="mt-3 flex gap-6">
                  <div>
                    <p className="font-display text-2xl font-extrabold">{activo.postulaciones}</p>
                    <p className="text-sm text-muted">postulaciones</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-extrabold text-success-text">{activo.aceptadas}</p>
                    <p className="text-sm text-muted">aceptada{activo.aceptadas === 1 ? '' : 's'}</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-extrabold">{activo.denunciasHechas}</p>
                    <p className="text-sm text-muted">denuncias hechas</p>
                  </div>
                </div>
                {activo.ultimaActividad && <p className="mt-4 text-sm text-muted">Última actividad: {activo.ultimaActividad}</p>}
              </div>
            )}
          </div>

          {activo.auditoria && (
            <div className="mt-5 rounded-xl border border-line bg-surface p-5">
              <p className="font-display text-lg font-bold">Registro de auditoría</p>
              <div className="mt-3 grid gap-3">
                {activo.auditoria.map((item) => (
                  <div key={item.evento} className="flex items-center gap-3 border-t border-line pt-3 first:border-t-0 first:pt-0">
                    <span className={`size-2 rounded-full ${item.colorClass}`} />
                    <p className="text-sm">
                      <span className="font-semibold">{item.evento}</span> · <span className="font-mono text-muted">{item.fecha}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
