import { useState } from 'react'
import { Link } from 'react-router'
import { CATEGORY_META } from '@/entities/categoria'
import type { Convocatoria } from '@/entities/convocatoria'

const PIN_POSITIONS = [
  { left: '58%', top: '62%' },
  { left: '72%', top: '78%' },
  { left: '52%', top: '48%' },
]

function CategoryPin({
  convocatoria,
  index,
  active,
  onClick,
}: {
  convocatoria: Convocatoria
  index: number
  active: boolean
  onClick: () => void
}) {
  const dot = CATEGORY_META[convocatoria.categoria].dot
  const position = PIN_POSITIONS[index % PIN_POSITIONS.length]!
  return (
    <button
      type="button"
      onClick={onClick}
      style={position}
      className={`focus-ring absolute flex size-9 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full rounded-br-sm text-sm font-bold text-white shadow-card transition hover:scale-110 ${dot} ${
        active ? 'ring-4 ring-white' : ''
      }`}
    >
      {index + 1}
    </button>
  )
}

export function MapaConvocatorias({ items }: { items: Convocatoria[] }) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null)
  const active = items.find((item) => item.id === activeId)

  return (
    <div className="grid overflow-hidden rounded-xl border border-line shadow-soft lg:grid-cols-[300px_1fr]">
      <div className="max-h-[640px] overflow-y-auto border-r border-line bg-surface p-4">
        <p className="mb-3 text-sm">
          <span className="font-bold">{items.length} por aquí</span>{' '}
          <span className="text-muted">en el área visible</span>
        </p>
        <div className="space-y-3">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`block w-full rounded-lg border p-3 text-left transition ${
                item.id === activeId ? 'border-brand shadow-soft' : 'border-line hover:bg-paper'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${CATEGORY_META[item.categoria].dot}`}>
                  {index + 1}
                </span>
                <h3 className="font-display text-base font-bold">{item.titulo}</h3>
              </div>
              <p className="mt-1 text-sm text-muted">
                {item.organizacion} · {CATEGORY_META[item.categoria].label}
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-sm font-semibold text-success-text">
                  {item.distanciaKm ? `a ${item.distanciaKm} km` : 'Sin ubicación'}
                </span>
                <Link to={`/opportunities/${item.id}`} className="text-sm font-semibold text-brand-deep hover:underline">
                  Abrir
                </Link>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative min-h-[520px] bg-paper"
        style={{
          backgroundImage:
            'linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        <div className="absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-brand/40" />
        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1">
          <span className="relative flex size-4 items-center justify-center rounded-full bg-brand">
            <span className="absolute size-4 animate-ping rounded-full bg-brand opacity-50" />
          </span>
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-semibold shadow-soft">Estás aquí</span>
        </div>

        {items.map((item, index) => (
          <CategoryPin
            key={item.id}
            convocatoria={item}
            index={index}
            active={item.id === activeId}
            onClick={() => setActiveId(item.id)}
          />
        ))}

        {active && (
          <div className="absolute left-[58%] top-[62%] w-64 -translate-y-[calc(100%+16px)] rounded-xl border border-line bg-surface p-4 shadow-pop">
            <p className="font-display text-base font-bold">{active.titulo}</p>
            <p className="mt-1 text-sm text-muted">
              {active.organizacion} · {active.distanciaKm ? `a ${active.distanciaKm} km` : 'Sin ubicación'}
            </p>
            <Link to={`/opportunities/${active.id}`} className="mt-2 inline-block text-sm font-semibold text-brand-deep hover:underline">
              Abrir detalle
            </Link>
          </div>
        )}

        <div className="absolute right-4 top-4 flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft">
          <button type="button" className="focus-ring flex size-9 items-center justify-center border-b border-line font-bold hover:bg-paper">
            +
          </button>
          <button type="button" className="focus-ring flex size-9 items-center justify-center font-bold hover:bg-paper">
            −
          </button>
        </div>

        <div className="absolute bottom-4 left-4 flex items-center gap-4 rounded-lg bg-surface/90 px-3 py-2 text-xs text-muted shadow-soft">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-brand" /> color = categoría
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-ink" /> varias juntas
          </span>
        </div>
      </div>
    </div>
  )
}
