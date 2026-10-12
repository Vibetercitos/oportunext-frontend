import { Link, useParams } from 'react-router'
import { CATEGORY_META } from '@/entities/categoria'
import { CONVOCATORIAS_MOCK, EstadoConvocatoriaBadge } from '@/entities/convocatoria'
import { Button } from '@/shared/ui'

export function ConvocatoriaDetallePage() {
  const { id } = useParams()
  const convocatoria =
    CONVOCATORIAS_MOCK.find((item) => item.id === id) ?? CONVOCATORIAS_MOCK[0]!
  const meta = CATEGORY_META[convocatoria.categoria]

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link to="/opportunities" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        ← Volver a descubrir
      </Link>

      <div className="relative mt-5">
        <div className="grid grid-cols-[1.4fr_1fr] gap-3 overflow-hidden rounded-arch">
          <div className={`relative flex min-h-80 items-end justify-end p-5 ${meta.gradient}`}>
            <div className="absolute left-5 top-5 flex gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
                <span className={`size-2 rounded-full ${meta.dot}`} /> {meta.label}
              </span>
              <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">4 fotos</span>
            </div>
          </div>
          <div className="grid grid-rows-[1fr_1fr] gap-3">
            <div className="rounded-arch bg-gradient-to-br from-cat-ambiente to-cat-ambiente-text" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-arch bg-gradient-to-br from-cat-animales to-cat-animales-text" />
              <div className="relative flex items-center justify-center rounded-arch bg-gradient-to-br from-cat-cultura to-cat-cultura-text text-lg font-bold text-white">
                +1
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-5 -mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-6 shadow-pop">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-tight">{convocatoria.titulo}</h1>
            <p className="mt-2 text-muted">{convocatoria.organizacion} · {convocatoria.ubicacion}</p>
          </div>
          <Button variant="outline" fullWidth={false}>
            🔖 Guardar
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg bg-brand p-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">A qué distancia</p>
              <p className="mt-1 font-display text-xl font-extrabold">
                {convocatoria.distanciaKm ? `${convocatoria.distanciaKm} km` : 'Remoto'}
              </p>
            </div>
            <div className="rounded-lg bg-cat-animales-soft p-4 text-cat-animales-text">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Horario</p>
              <p className="mt-1 font-display text-xl font-extrabold">{convocatoria.horario}</p>
            </div>
            <div className="rounded-lg bg-cat-ambiente-soft p-4 text-cat-ambiente-text">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Cupos</p>
              <p className="mt-1 font-display text-xl font-extrabold">{convocatoria.postulantes} de {convocatoria.cupos}</p>
            </div>
            <div className="rounded-lg bg-cat-cultura-soft p-4 text-cat-cultura-text">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Cuándo</p>
              <p className="mt-1 font-display text-xl font-extrabold">{convocatoria.fecha}</p>
            </div>
          </div>

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">Lo que harás</h2>
            <p className="mt-3 leading-7 text-muted">{convocatoria.descripcion}</p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold text-brand-deep">
              📍 {convocatoria.modalidad} · se realiza en el local de la organización
            </span>
          </section>

          {convocatoria.buscan && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="font-display text-2xl font-extrabold">A quién buscan</h2>
              <p className="mt-1 text-sm text-muted">Si tienes algo de esto, encajas. No hace falta todo.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {convocatoria.buscan.map((tag) => (
                  <span key={tag} className="rounded-full border-[1.5px] border-line px-4 py-1.5 text-sm font-semibold">
                    {tag}
                  </span>
                ))}
              </div>
              {convocatoria.requisito && (
                <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
                  <span className="font-bold text-ink">Requisito:</span> {convocatoria.requisito}
                </p>
              )}
            </section>
          )}

          <section className="rounded-xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-extrabold">Dónde queda</h2>
              <span className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-semibold text-brand-deep">Abrir en mapas</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {convocatoria.ubicacion}{convocatoria.distanciaKm ? ` · a ${convocatoria.distanciaKm} km de ti` : ''}
            </p>
            <div
              className="relative mt-4 min-h-64 overflow-hidden rounded-arch bg-brand-soft"
              style={{
                backgroundImage:
                  'linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            >
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-3xl">📍</span>
            </div>
          </section>
        </div>

        <aside className="grid h-fit gap-4">
          <div className="rounded-xl bg-ink p-6 text-white">
            <div className="flex items-center justify-between">
              <EstadoConvocatoriaBadge estado={convocatoria.estado} />
              <span className="text-sm text-white/70">quedan {convocatoria.cupos - convocatoria.postulantes} cupos</span>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-success"
                style={{ width: `${Math.min(100, (convocatoria.postulantes / convocatoria.cupos) * 100)}%` }}
              />
            </div>
            <Button className="mt-5">Postular ahora</Button>
            <p className="mt-3 text-sm leading-6 text-white/70">
              Postulas con los datos de tu perfil. La organización verá tu perfil y tu CV.
            </p>
          </div>
          <Button variant="danger">🚩 Denunciar</Button>
        </aside>
      </div>
    </main>
  )
}
