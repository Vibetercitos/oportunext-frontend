import { useState } from 'react'
import { Link } from 'react-router'
import { applicationApi } from '../api/application-api'
import { describeError, isApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Button } from '@/shared/ui'

export interface ApplyButtonProps {
  opportunityId: string
  profileComplete: boolean | null
  alreadyApplied: boolean
  onApplied?: () => void
  label?: string
  recommendationId?: string | null
}

export function ApplyButton({ opportunityId, profileComplete, alreadyApplied, onApplied, label = 'Postular', recommendationId }: ApplyButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (alreadyApplied || submitted) return <p role="status" className="font-semibold text-success-text">Ya postulaste a esta convocatoria.</p>
  if (profileComplete === null) return <Button disabled>Comprobando perfil…</Button>
  if (!profileComplete) {
    return <div className="space-y-2"><p className="text-sm text-muted">Completa tu perfil antes de postular.</p><Link to={ROUTES.profile} className="font-semibold text-brand-deep underline">Ir a mi perfil</Link></div>
  }

  async function apply() {
    setSubmitting(true)
    setError(null)
    const attribution = recommendationId
      ? { source: 'recommendation' as const, recommendationId }
      : { source: 'direct' as const }
    try {
      await applicationApi.apply(opportunityId, attribution)
      setSubmitted(true)
      setConfirming(false)
      if (onApplied) onApplied()
    } catch (cause) {
      if (isApiError(cause, 'APPLICATION_DUPLICATE')) {
        setSubmitted(true)
      } else if (isApiError(cause, 'PROFILE_INCOMPLETE')) {
        setError('Tu perfil aún no está completo. Revísalo antes de postular.')
      } else if (isApiError(cause, 'OPPORTUNITY_NOT_FOUND')) {
        setError('Esta convocatoria ya no está disponible para postular.')
      } else {
        setError(describeError(cause))
      }
    }
    setSubmitting(false)
  }

  return <div className="space-y-3">
    {error && <Alert tone="error">{error}</Alert>}
    {confirming ? <div className="rounded-xl border border-line bg-surface p-4">
      <p className="mb-3 font-semibold">¿Confirmas tu postulación?</p>
      <div className="flex gap-2"><Button onClick={() => void apply()} loading={submitting} loadingText="Enviando…">Confirmar</Button><Button variant="secondary" onClick={() => setConfirming(false)} disabled={submitting}>Cancelar</Button></div>
    </div> : <Button onClick={() => setConfirming(true)}>{label}</Button>}
  </div>
}
