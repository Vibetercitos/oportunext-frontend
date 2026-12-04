import { useMemo, useState } from 'react'
import { generatePath, Link } from 'react-router'
import { CATEGORY_META, categoryOf } from '@/entities/categoria'
import { distanceOrPlace, type OpportunitySummary, type SearchReference } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { type MapPoint, MapView } from '@/shared/ui'

/** Center of Peru, for a search without results or reference. */
const PERU = { lat: -9.19, lng: -75.0152 }

export interface OpportunitiesMapProps {
  items: OpportunitySummary[]
  total: number
  reference: SearchReference | null
  radiusKm: number | null
}

/** The same results as the list, as pins of their category color. */
export function OpportunitiesMap({ items, total, reference, radiusKm }: OpportunitiesMapProps) {
  const located = useMemo(() => items.filter((item) => item.point), [items])
  const [selectedId, setSelectedId] = useState<string | null>(located[0]?.id ?? null)
  const selected = located.find((item) => item.id === selectedId) ?? null
  const unlocated = items.length - located.length

  const points = useMemo<MapPoint[]>(
    () =>
      located.map((item, index) => ({
        id: item.id,
        position: item.point!,
        number: index + 1,
        label: `${index + 1}. ${item.title}`,
        className: item.category ? CATEGORY_META[categoryOf(item.category)].dot : 'bg-brand',
      })),
    [located],
  )
  const referencePoint = useMemo(() => (reference ? { lat: reference.lat, lng: reference.lng } : null), [reference])

  return (
    <div className="grid min-h-[calc(100vh-154px)] overflow-hidden border-t border-line lg:grid-cols-[320px_1fr]">
      <div className="max-h-[calc(100vh-154px)] overflow-y-auto border-r border-line bg-paper p-4">
        <p className="mb-3 text-sm">
          <span className="font-bold">{located.length} por aquí</span><span className="text-muted"> en el área visible</span>
          {total > items.length && <span className="text-muted"> de {total}</span>}
          {unlocated > 0 && (
            <span className="block text-muted">
              {unlocated} sin ubicación en el mapa
            </span>
          )}
        </p>
        <ol className="space-y-3">
          {located.map((item, index) => {
            const meta = item.category ? CATEGORY_META[categoryOf(item.category)] : null
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === selectedId}
                  onClick={() => setSelectedId(item.id)}
                  className={`block w-full rounded-xl border bg-surface p-3 text-left transition ${
                    item.id === selectedId ? 'border-brand shadow-soft' : 'border-line hover:border-brand'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${meta?.dot ?? 'bg-brand'}`}
                    >
                      {index + 1}
                    </span>
                    <span className="font-display text-base font-bold">{item.title}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    {item.organization?.name ?? item.institutionName ?? 'Institución externa'}
                    {meta ? ` · ${meta.label}` : ''}
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold text-success-text">{distanceOrPlace(item)}</span>
                  <span className="mt-1 block text-right text-xs font-semibold text-brand-deep">Abrir</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="relative">
        <MapView
          label="Mapa de convocatorias"
          className="discovery-map h-[calc(100vh-154px)] min-h-[560px] rounded-none border-0"
          center={referencePoint ?? located[0]?.point ?? PERU}
          zoom={located.length || referencePoint ? 13 : 5}
          points={points}
          selectedId={selectedId}
          onPointSelect={setSelectedId}
          fitToPoints
          marker={referencePoint}
          markerLabel="Tu punto de referencia"
          circle={referencePoint && radiusKm ? { center: referencePoint, radiusKm } : null}
        />
        {selected && (
          <div
            role="dialog"
            aria-label={`Resumen de ${selected.title}`}
            className="pointer-events-none absolute left-1/2 top-1/2 z-[1000] w-72 -translate-x-1/2 rounded-xl border border-line bg-surface p-4 shadow-pop"
          >
            <p className="font-display text-base font-bold">{selected.title}</p>
            <p className="mt-1 text-sm text-muted">
              {selected.organization?.name ?? selected.institutionName ?? 'Institución externa'} · {distanceOrPlace(selected)}
            </p>
            <Link
              to={generatePath(ROUTES.opportunityDetail, { id: selected.id })}
              state={{ reference }}
              className="pointer-events-auto mt-2 inline-block text-sm font-semibold text-brand-deep hover:underline"
            >
              Abrir detalle
            </Link>
          </div>
        )}
        <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] rounded-xl bg-surface px-4 py-2 text-xs text-muted shadow-soft">📍 color = categoría &nbsp; 📍 varias juntas</div>
      </div>
    </div>
  )
}
