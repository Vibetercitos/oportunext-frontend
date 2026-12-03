import { useEffect, useRef, useState } from 'react'
import { generatePath, Link, useLocation } from 'react-router'
import { CATEGORY_META, categoryOf } from '@/entities/categoria'
import { type Opportunity, OpportunityStatusBadge } from '@/entities/convocatoria'
import { OnboardingPanel } from '@/features/onboarding'
import { opportunityApi } from '@/features/publicar-convocatoria'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, buttonClassName, PageSpinner } from '@/shared/ui'

const DAY = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const INSTANT = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'America/Lima' })

/** "2026-11-30" → "30 nov" (a calendar date, no time zone shift). */
const formatDate = (date: string) => DAY.format(new Date(`${date}T00:00:00Z`))

const REMOVAL_ORIGIN = {
  report: 'baja tras una denuncia confirmada',
  admin: 'baja por decisión del administrador',
} as const

const editPath = (id: string) => generatePath(ROUTES.editOpportunity, { id })

function PublishedCard({ opportunity }: { opportunity: Opportunity }) {
  const meta = opportunity.category ? CATEGORY_META[categoryOf(opportunity.category)] : null
  return (
    <article aria-label={opportunity.title} className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
      <div className={`relative flex items-center justify-between p-5 ${meta?.gradient ?? 'bg-neutral-soft'}`}>
        {opportunity.coverImage && (
          <img src={opportunity.coverImage.url} alt="" className="absolute inset-0 size-full object-cover opacity-40" />
        )}
        <span className="relative inline-flex items-center gap-2 rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">
          {meta && <span className={`size-2 rounded-full ${meta.dot}`} />} {meta?.label ?? 'Sin categoría'}
        </span>
        <span className="relative">
          <OpportunityStatusBadge status={opportunity.status} />
        </span>
      </div>
      <div className="p-6">
        <h2 className="font-display text-2xl font-extrabold">{opportunity.title}</h2>
        <p className="mt-1 text-sm text-muted">
          {opportunity.publishedAt && `publicada el ${INSTANT.format(new Date(opportunity.publishedAt))}`}
          {opportunity.endDate && ` · cierra ${formatDate(opportunity.endDate)}`}
          {opportunity.location?.district && ` · ${opportunity.location.district}`}
        </p>
        {opportunity.applicationCounts && (
          <p className="mt-3 text-sm font-semibold text-ink">
            {opportunity.applicationCounts.total} postulantes · {opportunity.applicationCounts.pendingReview} por revisar
          </p>
        )}
        <div className="mt-5 flex items-center gap-4">
          <Link
            to={generatePath(ROUTES.applicants, { id: opportunity.id })}
            className={`flex-1 ${buttonClassName()}`}
          >
            Revisar postulantes
          </Link>
          <Link to={editPath(opportunity.id)} className="text-sm font-semibold text-muted hover:text-ink">
            Editar
          </Link>
        </div>
      </div>
    </article>
  )
}

function DraftCard({ opportunity }: { opportunity: Opportunity }) {
  return (
    <article aria-label={opportunity.title} className="rounded-xl border-[1.5px] border-dashed border-line bg-surface p-6">
      <OpportunityStatusBadge status="draft" />
      <h3 className="mt-3 font-display text-xl font-extrabold">{opportunity.title}</h3>
      <Link to={editPath(opportunity.id)} className="mt-3 inline-block text-sm font-semibold text-brand-deep hover:underline">
        Seguir editando →
      </Link>
    </article>
  )
}

function ClosedCard({ opportunity }: { opportunity: Opportunity }) {
  return (
    <article aria-label={opportunity.title} className="rounded-xl border border-line bg-paper p-6">
      <OpportunityStatusBadge status="closed" />
      <h3 className="mt-3 font-display text-xl font-extrabold">{opportunity.title}</h3>
      {opportunity.endDate && <p className="mt-1 text-sm text-muted">cerró el {formatDate(opportunity.endDate)}</p>}
      <Link
        to={generatePath(ROUTES.applicants, { id: opportunity.id })}
        className="mt-3 inline-block text-sm font-semibold text-brand-deep hover:underline"
      >
        Ver postulantes →
      </Link>
    </article>
  )
}

/** The manager sees the reason, never who reported it. */
function RemovedCard({ opportunity }: { opportunity: Opportunity }) {
  return (
    <article aria-label={opportunity.title} className="rounded-xl bg-danger-soft p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <OpportunityStatusBadge status="removed" />
          <h3 className="mt-2 font-display text-xl font-extrabold">{opportunity.title}</h3>
        </div>
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-danger text-danger-text"
        >
          !
        </span>
      </div>
      {opportunity.removal && (
        <p className="mt-2 text-sm text-danger-text">
          <span className="font-bold">Motivo:</span> {opportunity.removal.reason} · {REMOVAL_ORIGIN[opportunity.removal.origin]}.
        </p>
      )}
    </article>
  )
}

type Load = { status: 'loading' } | { status: 'ready'; items: Opportunity[] } | { status: 'error'; message: string }

/** "Tus convocatorias": every opportunity of the manager's organization, by status. */
export function GestorConvocatoriasPage() {
  const home = useRef<HTMLHeadingElement>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice
  const [load, setLoad] = useState<Load>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    opportunityApi.listMine({ pageSize: 100 }, controller.signal).then(
      (page) => setLoad({ status: 'ready', items: page.items }),
      (error) => {
        if (!controller.signal.aborted) setLoad({ status: 'error', message: describeError(error) })
      },
    )
    return () => controller.abort()
  }, [])

  const byStatus = (status: Opportunity['status']) =>
    load.status === 'ready' ? load.items.filter((o) => o.status === status) : []
  const published = byStatus('published')
  const others = [...byStatus('draft'), ...byStatus('closed'), ...byStatus('removed')]

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 ref={home} tabIndex={-1} className="font-display text-5xl font-extrabold tracking-tight">Tus convocatorias</h1>
        <Link data-onboarding-target="new-opportunity" to={ROUTES.newOpportunity} state={guideOpen ? { onboarding: 'opportunity' } : undefined} className={buttonClassName({ fullWidth: false })}>
          + Nueva
        </Link>
      </div>

      <OnboardingPanel role="manager" focusHome={() => home.current?.focus()} onGuideOpenChange={setGuideOpen} />
      {notice && (
        <div className="mb-5">
          <Alert tone="success">{notice}</Alert>
        </div>
      )}
      {load.status === 'loading' && <PageSpinner fullScreen={false} />}
      {load.status === 'error' && <Alert tone="error">{load.message}</Alert>}

      {load.status === 'ready' && load.items.length === 0 && (
        <div className="rounded-xl border-[1.5px] border-dashed border-brand/40 bg-brand-soft p-10 text-center">
          <p className="font-display text-2xl font-extrabold text-ink">Todavía no tienes convocatorias</p>
          <p className="mt-2 text-sm text-muted">Crea la primera: puedes guardarla como borrador y publicarla cuando esté lista.</p>
          <Link to={ROUTES.newOpportunity} className={`mt-5 ${buttonClassName({ fullWidth: false })}`}>
            Crear mi primera convocatoria
          </Link>
        </div>
      )}

      {load.status === 'ready' && load.items.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <section aria-label="Publicadas" className="grid content-start gap-5">
            {published.map((o) => (
              <PublishedCard key={o.id} opportunity={o} />
            ))}
            <Link
              to={ROUTES.newOpportunity}
              className="focus-ring flex min-h-32 items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-brand/40 bg-brand-soft text-base font-bold text-brand-deep transition hover:bg-brand-soft/70"
            >
              + Publicar otra convocatoria
            </Link>
          </section>

          <section aria-label="Borradores, cerradas y dadas de baja" className="grid content-start gap-5">
            {others.map((o) =>
              o.status === 'draft' ? (
                <DraftCard key={o.id} opportunity={o} />
              ) : o.status === 'closed' ? (
                <ClosedCard key={o.id} opportunity={o} />
              ) : (
                <RemovedCard key={o.id} opportunity={o} />
              ),
            )}
          </section>
        </div>
      )}
    </main>
  )
}
