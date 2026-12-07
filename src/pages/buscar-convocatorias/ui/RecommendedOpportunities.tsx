import { type CSSProperties, useEffect, useEffectEvent, useRef, useState } from 'react'
import { generatePath, Link, useNavigate } from 'react-router'
import { OpportunityCard } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { Alert } from '@/shared/ui'
import { recommendationsApi } from '../api/recommendations-api'
import type { Recommendations } from '../model/recommendation'

/** Reasons and warnings shown inside each card; the rest weigh less. */
const MAX_REASONS = 3
const MAX_WARNINGS = 2

interface TrackState {
  start: boolean
  end: boolean
  pages: number
  page: number
}

/**
 * "Recomendadas para ti" (Matching IA): what the backend recommends for the
 * volunteer's profile, each card with its affinity, reasons and warnings.
 * One-row carousel moved with arrows, page dots or by swiping (never on its
 * own), with the scrollbar hidden and a soft fade on the side with more. If
 * the request fails the section stays hidden, so the search keeps working.
 */
export function RecommendedOpportunities() {
  const navigate = useNavigate()
  const [data, setData] = useState<Recommendations | null>(null)
  const track = useRef<HTMLUListElement>(null)
  const [state, setState] = useState<TrackState>({ start: true, end: true, pages: 1, page: 0 })

  useEffect(() => {
    const controller = new AbortController()
    recommendationsApi.get(controller.signal).then(setData, () => setData(null))
    return () => controller.abort()
  }, [])

  function measure() {
    const list = track.current
    if (!list) return
    const pages = Math.max(1, Math.ceil((list.scrollWidth - 8) / list.clientWidth))
    // A few pixels of slack: snapping can leave the track a little off the edge.
    const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 8
    setState({
      start: list.scrollLeft <= 8,
      end,
      pages,
      page: end ? pages - 1 : Math.round(list.scrollLeft / list.clientWidth),
    })
  }

  // Re-measure when the recommendations arrive and on every resize.
  const remeasure = useEffectEvent(measure)
  useEffect(() => {
    remeasure()
    const onResize = () => remeasure()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [data])

  const scrollTo = (left: number) => track.current?.scrollTo({ left, behavior: 'smooth' })
  const move = (direction: 1 | -1) => {
    const list = track.current
    if (list) scrollTo(list.scrollLeft + direction * list.clientWidth)
  }

  if (!data || (data.items.length === 0 && data.warnings.length === 0)) return null

  return (
    <section aria-label="Recomendadas para ti" aria-roledescription="carrusel" className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Recomendadas para ti</h2>
          <p className="mt-1 text-sm text-muted">Según tus habilidades, tus áreas de interés, tu horario y tu distrito.</p>
        </div>
        {data.items.length > 0 && state.pages > 1 && (
          <div className="hidden shrink-0 gap-2 sm:flex">
            <ArrowButton label="Recomendaciones anteriores" disabled={state.start} onClick={() => move(-1)} direction="left" />
            <ArrowButton label="Más recomendaciones" disabled={state.end} onClick={() => move(1)} direction="right" />
          </div>
        )}
      </div>
      {data.warnings.map((warning) => (
        <div key={warning} className="mt-3">
          <Alert tone="info">
            {warning}{' '}
            <Link to={ROUTES.profile} className="font-semibold underline">
              Ir a mi perfil
            </Link>
          </Alert>
        </div>
      ))}
      {data.items.length > 0 && (
        <>
          <ul
            ref={track}
            onScroll={measure}
            style={fadeMask(state)}
            className="mt-3 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {data.items.map((item, index) => (
              <li
                key={item.opportunity.id}
                aria-roledescription="recomendación"
                aria-label={`${index + 1} de ${data.items.length}`}
                className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-10px)] xl:w-[calc((100%-40px)/3)]"
              >
                <OpportunityCard
                  opportunity={item.opportunity}
                  onOpen={(event) => {
                    if (!item.id || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
                      reportClick(item.id)
                      return
                    }
                    event.preventDefault()
                    const to = generatePath(ROUTES.opportunityDetail, { id: item.opportunity.id })
                    void recommendationsApi.click(item.id, AbortSignal.timeout(3000)).then(
                      () => navigate(to, { state: { recommendationId: item.id } }),
                      () => navigate(to),
                    )
                  }}
                  badge={
                    <span className="rounded-full bg-surface/95 px-3 py-1 text-xs font-bold text-success-text shadow-soft">
                      {item.score} % de afinidad
                    </span>
                  }
                >
                  {item.reasons.length > 0 && (
                    <ul aria-label={`Por qué te recomendamos ${item.opportunity.title}`} className="space-y-1 text-sm text-ink">
                      {item.reasons.slice(0, MAX_REASONS).map((reason) => (
                        <li key={reason} className="flex gap-2">
                          <span aria-hidden="true" className="text-brand">✓</span>
                          {reason}
                        </li>
                      ))}
                    </ul>
                  )}
                  {item.warnings.length > 0 && (
                    <ul aria-label={`Ten en cuenta sobre ${item.opportunity.title}`} className="mt-2 space-y-1 text-sm text-warning-text">
                      {item.warnings.slice(0, MAX_WARNINGS).map((warning) => (
                        <li key={warning} className="flex gap-2">
                          <span aria-hidden="true">!</span>
                          {warning}
                        </li>
                      ))}
                    </ul>
                  )}
                </OpportunityCard>
              </li>
            ))}
          </ul>
          {state.pages > 1 && (
            <div role="group" aria-label="Posición en las recomendaciones" className="mt-3 flex justify-center gap-2">
              {Array.from({ length: state.pages }, (_, page) => (
                <button
                  key={page}
                  type="button"
                  aria-label={`Ir al grupo ${page + 1} de ${state.pages}`}
                  aria-current={page === state.page ? 'true' : undefined}
                  onClick={() => scrollTo(page * (track.current?.clientWidth ?? 0))}
                  className={`focus-ring h-2 rounded-full transition-all ${page === state.page ? 'w-6 bg-brand' : 'w-2 bg-line hover:bg-muted'}`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}

/**
 * Tells the backend the volunteer opened a recommendation. Fire and forget:
 * the navigation does not wait for it, and a failure stays invisible.
 */
function reportClick(id: string | undefined) {
  if (id) recommendationsApi.click(id).catch(() => {})
}

/** Soft fade on the side that still has cards, instead of a scrollbar. */
function fadeMask({ start, end }: TrackState): CSSProperties | undefined {
  if (start && end) return undefined
  const left = start ? 'black 0' : 'transparent 0, black 48px'
  const right = end ? 'black 100%' : 'black calc(100% - 48px), transparent 100%'
  const mask = `linear-gradient(to right, ${left}, ${right})`
  return { maskImage: mask, WebkitMaskImage: mask }
}

function ArrowButton({
  label,
  disabled,
  onClick,
  direction,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  direction: 'left' | 'right'
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="focus-ring grid size-10 place-items-center rounded-full border border-line bg-surface text-ink shadow-soft transition hover:bg-paper disabled:opacity-35 disabled:shadow-none"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
      </svg>
    </button>
  )
}
