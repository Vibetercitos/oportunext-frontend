import { useState } from 'react'
import { Badge } from '@/shared/ui'
import { DENUNCIAS_MOCK } from '../model/admin-mock'
import { AdminShell } from './AdminShell'

export function AdminDenunciasPage() {
  const [activeId, setActiveId] = useState(DENUNCIAS_MOCK[0]!.id)
  const [motivoElegido, setMotivoElegido] = useState(0)
  const activa = DENUNCIAS_MOCK.find((d) => d.id === activeId)!
  const totalPendientes = DENUNCIAS_MOCK.reduce((sum, d) => sum + d.pendientes, 0)

  return (
    <AdminShell>
      <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold">
        Bandeja de denuncias{' '}
        <span className="rounded-md bg-neutral-soft px-2 py-1 text-sm font-semibold text-muted">
          {totalPendientes} pendientes · {DENUNCIAS_MOCK.length} convocatorias
        </span>
      </h1>
      <p className="mt-1 text-muted">No ves quién denunció. Resuelve desestimando o dando de baja.</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="grid gap-3">
          {DENUNCIAS_MOCK.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveId(d.id)}
              className={`rounded-xl border-2 bg-surface p-4 text-left transition ${d.id === activeId ? 'border-danger' : 'border-line hover:bg-paper'}`}
            >
              <div className="flex items-center justify-between">
                <Badge tone={d.estado === 'oculta' ? 'warning' : 'success'}>{d.estado === 'oculta' ? 'Oculta' : 'Publicada'}</Badge>
                <span className="text-xs text-muted">{d.codigo}</span>
              </div>
              <p className="mt-2 font-display text-lg font-extrabold">{d.titulo}</p>
              <p className="text-sm text-muted">{d.organizacion} · {d.ubicacion}</p>
              <p className="mt-1 text-sm font-semibold text-danger-text">{d.pendientes} denuncia{d.pendientes === 1 ? '' : 's'} pendiente{d.pendientes === 1 ? '' : 's'}</p>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold">
              <span className="h-7 w-1.5 rounded-full bg-cat-ambiente" /> {activa.titulo}
            </h2>
            {activa.estado === 'oculta' && <Badge tone="warning">Oculta automáticamente</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">
            {activa.organizacion} · {activa.ubicacion} · publicada el {activa.publicadaEl} ·{' '}
            <span className="font-semibold text-brand-deep">ver pública</span>
          </p>

          <p className="mt-6 text-xs font-bold uppercase tracking-wide text-muted">Motivos reportados</p>
          <div className="mt-3 grid gap-2">
            {activa.motivos.map((m) => (
              <div key={m.motivo} className="flex items-center justify-between rounded-lg bg-paper px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-danger-text">⚠</span>
                  <div>
                    <p className="font-semibold">{m.motivo}</p>
                    {m.detalle && <p className="text-sm text-muted">{m.detalle}</p>}
                  </div>
                </div>
                <span className="font-bold text-danger-text">×{m.veces}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-sm font-semibold text-ink">Si la das de baja, ¿qué motivo verá el gestor?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...activa.motivos.map((m) => m.motivo), 'Otro…'].map((motivo, index) => (
              <button
                key={motivo}
                type="button"
                onClick={() => setMotivoElegido(index)}
                className={`focus-ring rounded-full px-4 py-2 text-sm font-semibold transition ${
                  motivoElegido === index ? 'bg-danger text-white' : 'border border-line text-muted hover:bg-paper'
                }`}
              >
                {motivo.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <span className="text-sm text-muted">Acción inmediata · queda en auditoría</span>
            <div className="flex gap-2">
              <button type="button" className="focus-ring rounded-md border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-paper">
                Desestimar
              </button>
              <button type="button" className="focus-ring rounded-md bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95">
                Dar de baja
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
