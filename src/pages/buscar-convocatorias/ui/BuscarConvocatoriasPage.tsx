import { useState } from 'react'
import { useSession } from '@/entities/session'
import { CATEGORY_META, type Categoria } from '@/entities/categoria'
import { CONVOCATORIAS_MOCK, ConvocatoriaCard } from '@/entities/convocatoria'
import { Chip, SegmentedControl, Toggle } from '@/shared/ui'

type Vista = 'lista' | 'mapa'

const CATEGORIES: Categoria[] = ['educacion', 'ambiente', 'salud', 'cultura', 'animales', 'alimentacion']

function firstNameFrom(email: string | undefined) {
  if (!email) return 'voluntario'
  const local = email.split('@')[0] ?? ''
  const first = local.split(/[._-]/)[0] ?? local
  return first ? first[0]!.toUpperCase() + first.slice(1) : 'voluntario'
}

export function BuscarConvocatoriasPage() {
  const { user } = useSession()
  const [vista, setVista] = useState<Vista>('lista')
  const [categoria, setCategoria] = useState<Categoria | 'todas'>('todas')
  const [cerca, setCerca] = useState(true)

  const filtered =
    categoria === 'todas' ? CONVOCATORIAS_MOCK : CONVOCATORIAS_MOCK.filter((c) => c.categoria === categoria)

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <h1 className="font-display text-5xl font-extrabold leading-tight tracking-tight">
        Hola, {firstNameFrom(user?.email)}. Hay{' '}
        <span className="text-brand">{CONVOCATORIAS_MOCK.length * 6} formas</span> de ayudar cerca de ti.
      </h1>
      <p className="mt-3 flex items-center gap-1.5 text-muted">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        Santiago, Cusco · tu ubicación de ahora
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <Chip selected={categoria === 'todas'} onClick={() => setCategoria('todas')}>
            Todas
          </Chip>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoria(cat)}
              className={`focus-ring inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                categoria === cat
                  ? `border-transparent ${CATEGORY_META[cat].classes}`
                  : 'border-line bg-surface text-muted hover:bg-paper'
              }`}
            >
              <span className={`size-2 rounded-full ${CATEGORY_META[cat].dot}`} />
              {CATEGORY_META[cat].label}
            </button>
          ))}
        </div>
        <SegmentedControl
          label="Vista de resultados"
          options={[
            { label: 'Lista', value: 'lista' },
            { label: 'Mapa', value: 'mapa' },
          ]}
          value={vista}
          onChange={setVista}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit space-y-5">
          <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
            <Toggle checked={cerca} onChange={setCerca} label="Cerca de mí" />
            <p className="mt-2 text-sm text-muted">Ordena por distancia desde donde estás.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['5 km', '10 km', '25 km', '50 km'].map((item, index) => (
                <Chip key={item} selected={index === 1}>
                  {item}
                </Chip>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="font-display text-lg font-bold">Afinar</p>
              <button type="button" className="focus-ring text-sm font-semibold text-brand-deep hover:underline">
                Limpiar
              </button>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-muted">Modalidad</p>
              <div className="flex flex-wrap gap-2">
                <Chip selected>Presencial</Chip>
                <Chip>Virtual</Chip>
                <Chip>Híbrida</Chip>
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-muted">Cuándo</p>
              <div className="flex flex-wrap gap-2">
                <Chip>Mañanas</Chip>
                <Chip selected>Fines de semana</Chip>
              </div>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm font-medium text-muted">
              <input type="checkbox" className="size-4 rounded-sm border-line accent-brand" />
              Incluir virtuales
            </label>
          </div>
        </aside>

        <section>
          {vista === 'mapa' ? (
            <div className="grid min-h-[560px] gap-4 rounded-xl border border-line bg-surface p-5 shadow-soft lg:grid-cols-[1fr_320px]">
              <div className="rounded-arch relative min-h-96 overflow-hidden bg-gradient-to-br from-brand-soft via-paper to-cat-ambiente-soft">
                {filtered.map((convocatoria, index) => (
                  <button
                    key={convocatoria.id}
                    type="button"
                    className="focus-ring absolute rounded-full bg-brand px-3 py-2 text-sm font-bold text-white shadow-card"
                    style={{ left: `${24 + index * 21}%`, top: `${28 + index * 15}%` }}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                {filtered.map((convocatoria) => (
                  <ConvocatoriaCard key={convocatoria.id} convocatoria={convocatoria} variant="row" />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filtered[0] && (
                <div className="xl:col-span-2">
                  <ConvocatoriaCard convocatoria={filtered[0]} variant="featured" />
                </div>
              )}
              {filtered.slice(1).map((convocatoria) => (
                <ConvocatoriaCard key={convocatoria.id} convocatoria={convocatoria} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
