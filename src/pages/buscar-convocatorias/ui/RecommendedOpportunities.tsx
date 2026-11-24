import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { OpportunityCard } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { Alert, Badge } from '@/shared/ui'
import { recommendationsApi } from '../api/recommendations-api'
import type { Recommendations } from '../model/recommendation'

/**
 * "Recomendadas para ti" (Matching IA): what the backend recommends for the
 * volunteer's profile, with the reasons and warnings behind each one, in a
 * one-row carousel moved with arrows or by swiping (never on its own). If
 * the request fails the section stays hidden, so the search keeps working.
 */
export function RecommendedOpportunities() {
  const [data, setData] = useState<Recommendations | null>(null)
  const track = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const controller = new AbortController()
    recommendationsApi.get(controller.signal).then(setData, () => setData(null))
    return () => controller.abort()
  }, [])

  const updateEdges = useCallback(() => {
    const list = track.current
    if (!list) return
    // A few pixels of slack: snapping can leave the track a little off the edge.
    setEdges({
      start: list.scrollLeft <= 8,
      end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 8,
    })
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [data, updateEdges])

  const move = (direction: 1 | -1) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.9, behavior: 'smooth' })

  if (!data || (data.items.length === 0 && data.warnings.length === 0)) return null

  return (
    <section aria-label="Recomendadas para ti" aria-roledescription="carrusel" className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Recomendadas para ti</h2>
          <p className="mt-1 text-sm text-muted">Según tus habilidades, las causas que te interesan, tu horario y tu distrito.</p>
        </div>
        {data.items.length > 0 && (
          <div className="hidden shrink-0 gap-2 sm:flex">
            <ArrowButton label="Recomendaciones anteriores" disabled={edges.start} onClick={() => move(-1)} direction="left" />
            <ArrowButton label="Más recomendaciones" disabled={edges.end} onClick={() => move(1)} direction="right" />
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
        <ul
          ref={track}
          onScroll={updateEdges}
          className="mt-3 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4 pt-1"
        >
          {data.items.map((item, index) => (
            <li
              key={item.opportunity.id}
              aria-roledescription="recomendación"
              aria-label={`${index + 1} de ${data.items.length}`}
              className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-10px)] xl:w-[calc((100%-40px)/3)]"
            >
              <OpportunityCard opportunity={item.opportunity} />
              <div className="mt-3 space-y-2 px-2">
                <Badge tone="success" dot={false}>
                  {item.score} % de afinidad
                </Badge>
                {item.reasons.length > 0 && (
                  <ul aria-label={`Por qué te recomendamos ${item.opportunity.title}`} className="space-y-1 text-sm text-ink">
                    {item.reasons.map((reason) => (
                      <li key={reason} className="flex gap-2">
                        <span aria-hidden="true" className="text-brand">✓</span>
                        {reason}
                      </li>
                    ))}
                  </ul>
                )}
                {item.warnings.length > 0 && (
                  <ul aria-label={`Ten en cuenta sobre ${item.opportunity.title}`} className="space-y-1 text-sm text-warning-text">
                    {item.warnings.map((warning) => (
                      <li key={warning} className="flex gap-2">
                        <span aria-hidden="true">!</span>
                        {warning}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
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
      className="focus-ring grid size-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:bg-paper disabled:opacity-35"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
      </svg>
    </button>
  )
}
