import { Link } from 'react-router'
import { CATEGORY_META } from '@/entities/categoria'
import { Badge, buttonClassName } from '@/shared/ui'
import { BORRADOR, DADA_DE_BAJA, PUBLICADA, RESUMEN } from '../model/mis-convocatorias'

export function GestorConvocatoriasPage() {
  const meta = CATEGORY_META[PUBLICADA.categoria]

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Tus convocatorias</h1>
        <Link to="/manager/opportunities/new" className={buttonClassName({ fullWidth: false })}>
          + Nueva
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid gap-5">
          <article className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
            <div className={`flex items-center justify-between p-5 ${meta.gradient}`}>
              <span className="inline-flex items-center gap-2 rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">
                <span className={`size-2 rounded-full ${meta.dot}`} /> {meta.label}
              </span>
              <Badge tone="success">Publicada</Badge>
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-extrabold">{PUBLICADA.titulo}</h2>
              <p className="mt-1 text-sm text-muted">
                publicada el {PUBLICADA.publicadaEl} · cierra {PUBLICADA.cierra}
              </p>
              <div className="mt-5 flex gap-8">
                <div>
                  <p className="font-display text-2xl font-extrabold text-ink">{PUBLICADA.postulantes}</p>
                  <p className="text-sm text-muted">postulantes</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-warning-text">{PUBLICADA.porRevisar}</p>
                  <p className="text-sm text-muted">por revisar</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-success-text">{PUBLICADA.aceptados}</p>
                  <p className="text-sm text-muted">aceptados</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-4">
                <Link to={`/manager/opportunities/${PUBLICADA.id}/applicants`} className={`flex-1 ${buttonClassName()}`}>
                  Revisar postulantes
                </Link>
                <Link to={`/opportunities/${PUBLICADA.id}`} className="text-sm font-semibold text-muted hover:text-ink">
                  Ver
                </Link>
              </div>
            </div>
          </article>

          <button
            type="button"
            className="focus-ring flex min-h-32 items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-brand/40 bg-brand-soft text-base font-bold text-brand-deep transition hover:bg-brand-soft/70"
          >
            + Publicar otra convocatoria
          </button>
        </div>

        <div className="grid gap-5">
          <div className="rounded-xl bg-ink p-6 text-white">
            <p className="font-display text-4xl font-extrabold">{RESUMEN.postulantesTotal}</p>
            <p className="mt-2 text-sm text-white/70">
              postulantes en total
              <br />
              este mes · +{RESUMEN.vsAnterior} vs. anterior
            </p>
          </div>

          <div className="rounded-xl border-[1.5px] border-dashed border-line bg-surface p-6">
            <Badge tone="neutral">Borrador</Badge>
            <h3 className="mt-3 font-display text-xl font-extrabold">{BORRADOR.titulo}</h3>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-deep hover:underline">Seguir editando →</span>
          </div>

          <div className="rounded-xl bg-danger-soft p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge tone="danger">Dada de baja</Badge>
                <h3 className="mt-2 font-display text-xl font-extrabold">{DADA_DE_BAJA.titulo}</h3>
              </div>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-danger text-danger-text">!</span>
            </div>
            <p className="mt-2 text-sm text-danger-text">
              <span className="font-bold">Motivo:</span> {DADA_DE_BAJA.motivo}
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
