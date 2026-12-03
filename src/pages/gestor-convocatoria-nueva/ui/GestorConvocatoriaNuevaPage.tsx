import { useEffect, useState } from 'react'
import { generatePath, Link, useLocation, useNavigate, useParams } from 'react-router'
import { isEditable, type Opportunity } from '@/entities/convocatoria'
import { useSession } from '@/entities/session'
import { onboardingDestination } from '@/features/onboarding'
import { OpportunityForm, opportunityApi } from '@/features/publicar-convocatoria'
import { describeError, isApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, PageSpinner } from '@/shared/ui'
import { LocationPicker } from './LocationPicker'
import { OpportunityImages } from './OpportunityImages'

type Load =
  | { status: 'loading' }
  | { status: 'ready'; opportunity: Opportunity | null }
  | { status: 'not-editable'; opportunity: Opportunity }
  | { status: 'error'; message: string }

/** "Crea tu convocatoria" (`/new`) and its edition (`/:id/edit`). */
export function GestorConvocatoriaNuevaPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const fromGuide = onboardingDestination(location.state) === 'opportunity'
  const guideState = fromGuide ? { onboarding: 'opportunity' } : undefined
  const { user } = useSession()
  // Just created on /new: the page already has it and does not load it again.
  const passed = (location.state as { opportunity?: Opportunity } | null)?.opportunity
  const [load, setLoad] = useState<Load>(() =>
    !id ? { status: 'ready', opportunity: null } : passed?.id === id ? { status: 'ready', opportunity: passed } : { status: 'loading' },
  )

  useEffect(() => {
    if (!id || passed?.id === id) return
    const controller = new AbortController()
    opportunityApi.getOwn(id, controller.signal).then(
      (opportunity) =>
        setLoad(isEditable(opportunity.status) ? { status: 'ready', opportunity } : { status: 'not-editable', opportunity }),
      (error) => {
        if (controller.signal.aborted) return
        setLoad({
          status: 'error',
          message:
            isApiError(error, 'NOT_FOUND') || isApiError(error, 'FORBIDDEN')
              ? 'No encontramos esta convocatoria entre las de tu organización.'
              : describeError(error),
        })
      },
    )
    return () => controller.abort()
  }, [id, passed?.id])

  function onSaved(opportunity: Opportunity, action: 'draft' | 'published') {
    if (action === 'published') {
      navigate(ROUTES.myOpportunities, { state: { ...guideState, notice: `"${opportunity.title}" está publicada.` } })
    } else if (!id) {
      // The draft exists now: its URL lets the manager come back to it.
      navigate(generatePath(ROUTES.editOpportunity, { id: opportunity.id }), {
        replace: true,
        state: { ...guideState, opportunity },
      })
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link to={ROUTES.myOpportunities} state={guideState} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        {fromGuide ? 'Volver a primeros pasos' : '← Volver'}
      </Link>
      <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">
        {id ? 'Edita tu convocatoria' : 'Crea tu convocatoria'}
      </h1>

      {load.status === 'loading' && <PageSpinner fullScreen={false} />}
      {load.status === 'error' && (
        <div className="mt-6">
          <Alert tone="error">{load.message}</Alert>
        </div>
      )}
      {load.status === 'not-editable' && (
        <div className="mt-6">
          <Alert tone="info">
            "{load.opportunity.title}" ya no se puede modificar porque{' '}
            {load.opportunity.status === 'removed' ? 'fue dada de baja' : 'está cerrada'}.
          </Alert>
        </div>
      )}
      {load.status === 'ready' && (
        <OpportunityForm
          key={load.opportunity?.id ?? 'new'}
          opportunity={load.opportunity}
          organizationName={user?.organization?.name ?? 'Tu organización'}
          onSaved={onSaved}
          renderImages={(slot) => <OpportunityImages {...slot} />}
          renderLocation={(slot) => <LocationPicker {...slot} />}
        />
      )}
    </main>
  )
}
