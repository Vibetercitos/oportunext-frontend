import { useState } from 'react'
import { Badge } from '@/shared/ui'
import { CONVOCATORIAS_ADMIN } from '../model/admin-mock'
import { AdminShell } from './AdminShell'

const ESTADO_BADGE = {
  publicada: <Badge tone="success">Publicada</Badge>,
  oculta: <Badge tone="warning">Oculta</Badge>,
  dada_de_baja: <Badge tone="danger">Dada de baja</Badge>,
} as const

export function AdminConvocatoriasPage() {
  const [selected, setSelected] = useState<string[]>([])

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))
  }

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold">
          Convocatorias <span className="rounded-md bg-neutral-soft px-2 py-1 text-sm font-semibold text-muted">142 total</span>
        </h1>
        <div className="flex gap-2">
          <input className="focus-ring min-h-10 w-56 rounded-md border border-line bg-surface px-3 text-sm" placeholder="Buscar…" />
          <button type="button" className="focus-ring rounded-md border border-line bg-surface px-3 text-sm font-semibold hover:bg-paper">
            Filtros
          </button>
          <button type="button" className="focus-ring rounded-md border border-line bg-surface px-3 text-sm font-semibold hover:bg-paper">
            Ordenar
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <span className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">Todas</span>
          <span className="rounded-full px-4 py-2 text-sm font-semibold text-muted hover:bg-paper">Con denuncias</span>
          <span className="rounded-full px-4 py-2 text-sm font-semibold text-muted hover:bg-paper">Vencen esta semana</span>
        </div>
        <div className="flex gap-2">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">Estado: Publicada ×</span>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">Depto: Cusco ×</span>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-brand-soft px-4 py-3">
          <span className="text-sm font-semibold text-brand-deep">{selected.length} seleccionadas</span>
          <div className="flex gap-2">
            <button type="button" className="focus-ring rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-paper">
              Cambiar estado
            </button>
            <button type="button" className="focus-ring rounded-md border border-danger px-3 py-1.5 text-sm font-semibold text-danger-text hover:bg-danger-soft">
              Dar de baja
            </button>
            <button type="button" className="focus-ring rounded-md bg-ink px-3 py-1.5 text-sm font-semibold text-white">
              Exportar CSV
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              <th className="w-10 px-4 py-3" />
              <th className="px-4 py-3">Convocatoria</th>
              <th className="px-4 py-3">Organización</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Denuncias</th>
              <th className="px-4 py-3">Cierra</th>
            </tr>
          </thead>
          <tbody>
            {CONVOCATORIAS_ADMIN.map((fila) => (
              <tr key={fila.id} className={`border-t border-line ${selected.includes(fila.id) ? 'bg-brand-soft/40' : ''}`}>
                <td className="px-4 py-4">
                  <input type="checkbox" className="size-4 accent-brand" checked={selected.includes(fila.id)} onChange={() => toggle(fila.id)} />
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <span className={`h-8 w-1 rounded-full ${fila.colorClass}`} />
                    <div>
                      <p className="font-semibold">{fila.titulo}</p>
                      <p className="text-xs text-muted">{fila.codigo}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-muted">{fila.organizacion}</td>
                <td className="px-4 py-4">{ESTADO_BADGE[fila.estado]}</td>
                <td className={`px-4 py-4 font-semibold ${fila.denuncias.includes('pend') ? 'text-danger-text' : 'text-muted'}`}>{fila.denuncias}</td>
                <td className="px-4 py-4 text-muted">{fila.cierra}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-muted">
        <span>1–20 de 142</span>
        <div className="flex gap-1">
          {['‹', '1', '2', '3', '›'].map((item, index) => (
            <button
              key={item + index}
              type="button"
              className={`focus-ring size-8 rounded-md text-sm font-semibold ${
                item === '1' ? 'bg-ink text-white' : 'border border-line hover:bg-paper'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </AdminShell>
  )
}
