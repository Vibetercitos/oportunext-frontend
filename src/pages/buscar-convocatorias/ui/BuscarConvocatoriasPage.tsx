import { useState } from 'react'
import { CategoryTag } from '@/entities/categoria'
import { CONVOCATORIAS_MOCK, ConvocatoriaCard } from '@/entities/convocatoria'
import { Chip, SegmentedControl, Toggle } from '@/shared/ui'

type Vista = 'lista' | 'mapa'

export function BuscarConvocatoriasPage() {
  const [vista, setVista] = useState<Vista>('lista')
  const [cerca, setCerca] = useState(true)

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[280px_1fr]">
      <aside className="h-fit rounded-xl border border-line bg-surface p-5 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-wide text-faint">Filtros</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Buscar convocatorias</h1>
        <div className="mt-6 space-y-5">
          <label className="block">
            <span className="text-sm font-semibold text-muted">Texto</span>
            <input
              className="focus-ring mt-2 w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm"
              placeholder="Educación, salud, ambiente..."
            />
          </label>
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">Área</p>
            <div className="flex flex-wrap gap-2">
              <CategoryTag categoria="educacion" />
              <CategoryTag categoria="ambiente" />
              <CategoryTag categoria="salud" />
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">Modalidad</p>
            <div className="flex flex-wrap gap-2">
              <Chip selected>Presencial</Chip>
              <Chip>Híbrida</Chip>
              <Chip>Virtual</Chip>
            </div>
          </div>
          <Toggle checked={cerca} onChange={setCerca} label="Cerca de mí" />
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">Radio</p>
            <div className="flex flex-wrap gap-2">
              {['5 km', '10 km', '25 km', '50 km'].map((item, index) => (
                <Chip key={item} selected={index === 1}>
                  {item}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand-deep">MVP 1 · mock navegable</p>
            <h2 className="font-display text-4xl font-extrabold">Oportunidades activas</h2>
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

        {vista === 'mapa' ? (
          <div className="grid min-h-[560px] gap-4 rounded-xl border border-line bg-surface p-5 shadow-soft lg:grid-cols-[1fr_320px]">
            <div className="rounded-arch relative min-h-96 overflow-hidden bg-gradient-to-br from-brand-soft via-paper to-cat-ambiente-soft">
              {CONVOCATORIAS_MOCK.map((convocatoria, index) => (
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
              {CONVOCATORIAS_MOCK.map((convocatoria) => (
                <ConvocatoriaCard key={convocatoria.id} convocatoria={convocatoria} variant="row" />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            <div className="xl:col-span-2">
              <ConvocatoriaCard convocatoria={CONVOCATORIAS_MOCK[0]} variant="featured" />
            </div>
            {CONVOCATORIAS_MOCK.slice(1).map((convocatoria) => (
              <ConvocatoriaCard key={convocatoria.id} convocatoria={convocatoria} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
