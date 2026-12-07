import { Link } from 'react-router'
import { STATUS_LABELS, type Application, type ApplicationStatus } from '@/entities/application'
import { Badge, type BadgeTone } from '@/shared/ui'

const BADGE_TONE: Record<ApplicationStatus, BadgeTone> = {
  submitted: 'info', in_review: 'warning', accepted: 'success', rejected: 'danger', withdrawn: 'neutral',
}
const ACCENT_CLASS: Record<ApplicationStatus, string> = {
  submitted: 'bg-info', in_review: 'bg-warning', accepted: 'bg-success', rejected: 'bg-line', withdrawn: 'bg-line',
}
const CATEGORY_CLASS: Record<string, string> = {
  education: 'bg-cat-educacion', environment: 'bg-cat-ambiente', health: 'bg-cat-salud',
  culture: 'bg-cat-cultura', animals: 'bg-cat-animales', food: 'bg-cat-alimentacion',
}
const STATUS_NOTE: Record<ApplicationStatus, string> = {
  submitted: 'Tu postulación fue enviada.',
  in_review: 'La organización está revisando tu perfil.',
  accepted: 'La organización aceptó tu postulación.',
  rejected: 'Esta vez no se dio. Hay más oportunidades esperándote.',
  withdrawn: 'Retiraste esta postulación.',
}

const STEPS = ['Enviada', 'En revisión', 'Decisión'] as const

function stepIndexOf(status: ApplicationStatus) {
  if (status === 'submitted' || status === 'withdrawn') return 0
  if (status === 'in_review') return 1
  return 2
}

function StepTracker({ status }: { status: ApplicationStatus }) {
  const current = stepIndexOf(status)
  const done = status === 'accepted'
  return <div className="flex items-center">
    {STEPS.map((step, index) => {
      const reached = index <= current
      const complete = done || index < current
      return <div key={step} className="flex items-center">
        <div className="flex flex-col items-center gap-1.5">
          <span className={`flex size-7 items-center justify-center rounded-full border-2 text-xs font-bold ${complete ? 'border-success bg-success text-white' : reached ? 'border-brand bg-surface text-brand' : 'border-line bg-surface text-faint'}`}>
            {complete ? '✓' : reached ? '●' : index + 1}
          </span>
          <span className={`text-xs font-semibold ${reached ? 'text-ink' : 'text-faint'}`}>{step}</span>
        </div>
        {index < STEPS.length - 1 && <span className={`mx-2 h-0.5 w-16 sm:w-24 ${index < current || complete ? 'bg-success' : 'bg-line'}`} />}
      </div>
    })}
  </div>
}

export function ApplicationCard({ application, onWithdraw, withdrawing }: { application: Application; onWithdraw: (id: string) => void; withdrawing: boolean }) {
  const { opportunity, status } = application
  const date = new Date(application.createdAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })
  const canWithdraw = status === 'submitted' || status === 'in_review'
  return <article className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
    <span className={`absolute inset-y-0 left-0 w-1.5 ${ACCENT_CLASS[status]}`} />
    <div className="flex flex-wrap items-start justify-between gap-4 p-5 pl-6">
      <div className="flex items-start gap-4">
        <span className={`size-12 shrink-0 rounded-xl ${CATEGORY_CLASS[opportunity?.category ?? ''] ?? 'bg-brand-soft'}`} />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-extrabold">{opportunity?.title ?? 'Convocatoria no disponible'}</h2>
            <Badge tone={BADGE_TONE[status]}>{STATUS_LABELS[status]}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted">{opportunity?.organizationName ?? 'Organización no disponible'} · postulaste el {date}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {opportunity && <Link to={`/opportunities/${application.opportunityId}`} className="text-sm font-semibold text-brand-deep hover:underline">Ver convocatoria</Link>}
        {canWithdraw && <button type="button" onClick={() => onWithdraw(application.id)} disabled={withdrawing} className="focus-ring rounded-md border-[1.5px] border-line px-4 py-2 text-sm font-semibold hover:bg-paper disabled:opacity-50">{withdrawing ? 'Retirando…' : 'Retirar'}</button>}
      </div>
    </div>
    {(status !== 'rejected' && status !== 'withdrawn') && <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 pl-6">
      <StepTracker status={status} />
      <span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${status === 'accepted' ? 'bg-success-soft text-success-text' : 'text-muted'}`}>{STATUS_NOTE[status]}</span>
    </div>}
  </article>
}
