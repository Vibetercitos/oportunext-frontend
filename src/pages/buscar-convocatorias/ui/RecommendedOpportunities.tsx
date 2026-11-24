import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { OpportunityCard } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { Alert, Badge } from '@/shared/ui'
import { recommendationsApi } from '../api/recommendations-api'
import type { Recommendations } from '../model/recommendation'

const SHOWN = 6

/**
 * "Recomendadas para ti" (Matching IA): what the backend recommends for the
 * volunteer's profile, with the reasons and warnings behind each one. If the
 * request fails the section stays hidden, so the search keeps working.
 */
export function RecommendedOpportunities() {
  const [data, setData] = useState<Recommendations | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    recommendationsApi.get(controller.signal).then(setData, () => setData(null))
    return () => controller.abort()
  }, [])

  if (!data || (data.items.length === 0 && data.warnings.length === 0)) return null

  return (
    <section aria-label="Recomendadas para ti" className="mt-8">
      <h2 className="font-display text-2xl font-extrabold">Recomendadas para ti</h2>
      <p className="mt-1 text-sm text-muted">Según tus habilidades, las causas que te interesan, tu horario y tu distrito.</p>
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
        <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.items.slice(0, SHOWN).map((item) => (
            <li key={item.opportunity.id}>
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
