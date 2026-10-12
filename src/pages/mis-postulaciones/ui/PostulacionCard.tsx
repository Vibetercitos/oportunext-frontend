import { Badge, type BadgeTone } from '@/shared/ui'
import { ESTADO_LABELS, type Postulacion } from '../model/postulaciones'

const BADGE_TONE: Record<Postulacion['estado'], BadgeTone> = {
  enviada: 'info',
  en_revision: 'warning',
  aceptada: 'success',
  rechazada: 'danger',
}

const ACCENT_CLASS: Record<Postulacion['estado'], string> = {
  enviada: 'bg-info',
  en_revision: 'bg-warning',
  aceptada: 'bg-success',
  rechazada: 'bg-line',
}

const STEPS = ['Enviada', 'En revisión', 'Decisión'] as const

function stepIndexOf(estado: Postulacion['estado']) {
  if (estado === 'enviada') return 0
  if (estado === 'en_revision') return 1
  return 2
}

function StepTracker({ estado }: { estado: Postulacion['estado'] }) {
  const current = stepIndexOf(estado)
  const done = estado === 'aceptada'
  return (
    <div className="flex items-center">
      {STEPS.map((step, index) => {
        const reached = index <= current
        const complete = done || index < current
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex size-7 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  complete
                    ? 'border-success bg-success text-white'
                    : reached
                      ? 'border-brand bg-surface text-brand'
                      : 'border-line bg-surface text-faint'
                }`}
              >
                {complete ? '✓' : reached ? '●' : index + 1}
              </span>
              <span className={`text-xs font-semibold ${reached ? 'text-ink' : 'text-faint'}`}>{step}</span>
            </div>
            {index < STEPS.length - 1 && (
              <span className={`mx-2 h-0.5 w-16 sm:w-24 ${index < current || complete ? 'bg-success' : 'bg-line'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function PostulacionCard({ postulacion }: { postulacion: Postulacion }) {
  const isResuelta = postulacion.estado === 'aceptada' || postulacion.estado === 'rechazada'

  return (
    <article className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
      <span className={`absolute inset-y-0 left-0 w-1.5 ${ACCENT_CLASS[postulacion.estado]}`} />
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 pl-6">
        <div className="flex items-start gap-4">
          <span className={`size-12 shrink-0 rounded-xl ${postulacion.colorClass}`} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-extrabold">{postulacion.titulo}</h2>
              <Badge tone={BADGE_TONE[postulacion.estado]}>{ESTADO_LABELS[postulacion.estado]}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              {postulacion.organizacion}
              {postulacion.estado === 'rechazada' ? ` · ${postulacion.nota}` : postulacion.fecha ? ` · postulaste el ${postulacion.fecha}` : ''}
            </p>
          </div>
        </div>
        {postulacion.estado === 'aceptada' && (
          <span className="text-sm font-semibold text-brand-deep hover:underline">Ver convocatoria</span>
        )}
        {(postulacion.estado === 'enviada' || postulacion.estado === 'en_revision') && (
          <button type="button" className="focus-ring rounded-md border-[1.5px] border-line px-4 py-2 text-sm font-semibold hover:bg-paper">
            Retirar
          </button>
        )}
        {postulacion.estado === 'rechazada' && (
          <span className="text-sm font-semibold text-brand-deep hover:underline">Buscar similares</span>
        )}
      </div>
      {!isResuelta || postulacion.estado === 'aceptada' ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 pl-6">
          <StepTracker estado={postulacion.estado} />
          <span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${postulacion.estado === 'aceptada' ? 'bg-success-soft text-success-text' : 'text-muted'}`}>
            {postulacion.nota}
          </span>
        </div>
      ) : null}
    </article>
  )
}
