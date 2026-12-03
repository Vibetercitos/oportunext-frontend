import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useSession } from '@/entities/session'
import { ROUTES } from '@/shared/config'
import { Alert, Button, buttonClassName } from '@/shared/ui'
import { applyAction, readProgress, type Action, type OnboardingRole, type Progress, type Step } from '../api/onboarding-api'
import { onboardingDestination, onboardingEnabled } from '../model/return'
import { OnboardingCue, type Cue } from './OnboardingCue'

const label: Record<Step, string> = { pending: 'Pendiente', completed: 'Completado', omitted: 'Omitido' }
const linkStyle = `${buttonClassName({ fullWidth: false, variant: 'outline' })}`

type Props = { role: OnboardingRole; focusHome: () => void; focusDiscovery?: () => void; onGuideOpenChange?: (open: boolean) => void }

type GuideCue = Cue & { step: string }

function nextCue(progress: Progress | undefined, returnedFrom?: ReturnType<typeof onboardingDestination>): GuideCue | undefined {
  if (progress?.role === 'volunteer') {
    if (progress.steps.explore_opportunities === 'pending') return {
      step: 'explore', target: 'discover-search', title: 'Explora convocatorias', description: 'Busca por tema o habilidad. No necesitas postular para completar este paso.',
    }
    if (progress.steps.volunteer_profile === 'pending') return {
      step: 'profile', target: 'open-profile', title: 'Completa tu perfil', description: 'Abre Mi perfil para ver qué te falta completar.',
    }
  } else if (progress?.role === 'manager') {
    if (progress.steps.organization_profile === 'pending') return returnedFrom === 'organization' ? {
      step: 'organization', target: 'confirm-review', title: 'Revisa el perfil de tu organización', description: 'Marca la revisión como hecha. No necesitas editar el perfil.',
    } : {
      step: 'organization', target: 'open-organization', title: 'Revisa el perfil de tu organización', description: 'Consulta el perfil de tu organización. Si lo prefieres, omite la revisión.',
    }
    if (progress.steps.first_opportunity === 'pending') return {
      step: 'opportunity', target: 'new-opportunity', title: 'Prepara tu primera convocatoria', description: 'Usa + Nueva para empezar. Basta con guardar un borrador.',
    }
  }
}

export function OnboardingPanel(props: Props) {
  const { status, user } = useSession()
  if (!onboardingEnabled() || status !== 'authenticated'
    || user?.role !== props.role || user.needsName || (user.role === 'manager' && !user.organization)) return null
  const scope = `${user.id}:${user.role}:${user.organization?.id ?? ''}`
  return <Guide key={scope} {...props} />
}

function Guide({ role, focusHome, focusDiscovery, onGuideOpenChange }: Props) {
  const { state } = useLocation()
  const returnedFrom = onboardingDestination(state)
  const [progress, setProgress] = useState<Progress>()
  const [view, setView] = useState<'closed' | 'welcome' | 'steps' | 'complete'>('closed')
  const [requestedCue, setRequestedCue] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState<{ run: () => void; saving: boolean }>()
  const controller = useRef<AbortController | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const focusPanel = useRef(false)
  const id = useId()
  const cue = view === 'steps' ? nextCue(progress, returnedFrom) : undefined

  useEffect(() => {
    if (view !== 'steps') return
    onGuideOpenChange?.(true)
    return () => onGuideOpenChange?.(false)
  }, [view, onGuideOpenChange])

  function run(request: (signal: AbortSignal) => Promise<Progress>, accept: (value: Progress) => void, saving: boolean) {
    if (controller.current) return
    const operation = new AbortController()
    controller.current = operation
    setBusy(true)
    setRetry(undefined)
    void request(operation.signal).then((value) => {
      if (operation.signal.aborted) return
      if (value.role !== role) throw new Error('Unexpected onboarding role')
      setProgress(value)
      accept(value)
    }).catch(() => {
      if (!operation.signal.aborted) setRetry({ run: () => run(request, accept, saving), saving })
    }).finally(() => {
      if (!operation.signal.aborted) {
        controller.current = null
        setBusy(false)
      }
    })
  }

  function load() {
    run(async (signal) => {
      const current = await readProgress(signal)
      signal.throwIfAborted()
      if (current.welcomeEligible) return applyAction('claim_welcome', signal)
      if (current.status === 'in_progress') return applyAction('reconcile', signal)
      return current
    }, (value) => {
      if (value.welcomeGranted) setView('welcome')
      else if (value.status === 'in_progress') setView('steps')
      else if (value.completionPending) setView('complete')
    }, false)
  }

  useEffect(() => {
    load()
    return () => { controller.current?.abort(); controller.current = null }
    // The guide is remounted for a different account or organization.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (view !== 'closed' && focusPanel.current) {
      heading.current?.focus()
      focusPanel.current = false
    }
  }, [view])

  function act(action: Action, showFirstCue = false) {
    run((signal) => applyAction(action, signal), (value) => {
      if (action === 'dismiss' || action === 'acknowledge_completion') {
        setView('closed')
        // The manual trigger may be removed after completion.
        if (action === 'acknowledge_completion') focusHome()
        else requestAnimationFrame(() => trigger.current?.focus())
      } else if (value.status === 'completed') {
        if (value.completionPending) { focusPanel.current = true; setView('complete') }
        else { setView('closed'); focusHome() }
      } else if (value.status === 'in_progress') {
        if (action === 'start' || action === 'resume') {
          focusPanel.current = true
          setRequestedCue(showFirstCue ? nextCue(value, returnedFrom)?.target : undefined)
        }
        setView('steps')
      } else {
        setView('closed')
        focusHome()
      }
    }, true)
  }

  if (view === 'closed' && progress?.status === 'completed' && !progress.completionPending) return null
  const steps = progress?.role === 'volunteer' ? [
    { id: 'explore', name: 'Explora convocatorias', state: progress.steps.explore_opportunities, action: <Button fullWidth={false} variant="outline" disabled={busy} onClick={() => { focusDiscovery?.(); act('explore') }}>Explorar convocatorias</Button> },
    { id: 'profile', name: 'Completa tu perfil', state: progress.steps.volunteer_profile, action: <Link data-onboarding-target="open-profile" className={linkStyle} to={ROUTES.profile} state={{ onboarding: 'profile' }}>Ir a mi perfil</Link> },
  ] : progress?.role === 'manager' ? [
    { id: 'organization', name: 'Revisa el perfil de tu organización', state: progress.steps.organization_profile, action: <>
      <Link data-onboarding-target="open-organization" className={linkStyle} to={ROUTES.myOrganization} state={{ onboarding: 'organization' }}>Revisar perfil</Link>
      {returnedFrom === 'organization' && <Button data-onboarding-target="confirm-review" variant="outline" fullWidth={false} disabled={busy} onClick={() => act('review_organization')}>Marcar como revisado</Button>}
      <Button variant="outline" fullWidth={false} disabled={busy} onClick={() => act('skip_organization_review')}>Omitir revisión</Button>
    </> },
    { id: 'opportunity', name: 'Prepara tu primera convocatoria', state: progress.steps.first_opportunity,
      action: <Link className={linkStyle} to={ROUTES.newOpportunity} state={{ onboarding: 'opportunity' }}>Preparar convocatoria</Link>,
      completedAction: <Button variant="outline" fullWidth={false} onClick={focusHome}>Ver mis convocatorias</Button> },
  ] : []

  return (
    <section className={view === 'closed' ? 'my-4' : 'my-4 max-w-3xl rounded-xl border border-line bg-surface p-4'}
      data-onboarding-current={cue?.target}
      aria-label={view === 'closed' ? 'Guía de inicio' : undefined} aria-labelledby={view === 'closed' ? undefined : id}>
      {view === 'closed' ? (
        <button ref={trigger} className="focus-ring rounded text-sm font-bold text-brand-deep underline underline-offset-4" disabled={busy}
          onClick={() => {
            if (!progress) load()
            else if (progress.completionPending) { focusPanel.current = true; setView('complete') }
            else act(progress.status === 'not_started' ? 'start' : 'resume')
          }}>Primeros pasos</button>
      ) : <>
        <h2 id={id} ref={heading} tabIndex={-1} className="font-display text-2xl font-extrabold text-ink">
          {view === 'welcome' ? 'Empieza en OportuNext' : view === 'complete' ? '¡Completaste tus primeros pasos!' : 'Tus primeros pasos'}
        </h2>
        {view === 'welcome' && <p className="mt-2 text-sm text-muted">{role === 'volunteer'
          ? 'Completa tu perfil y descubre en qué convocatorias puedes ayudar.'
          : 'Revisa el perfil de tu organización y prepara una convocatoria. Puedes guardarla como borrador.'}</p>}
        {view === 'steps' && <>
          <p className="mt-2 text-sm text-muted" aria-live="polite">{steps.filter((step) => step.state !== 'pending').length} de {steps.length} pasos resueltos</p>
          <p className="mt-1 text-sm text-muted">Al terminar estos pasos, la guía dejará de aparecer.</p>
          <ol className="mt-2 divide-y divide-line border-y border-line">
            {steps.map((step) => {
              const current = cue?.step === step.id
              return <li key={step.id} aria-current={current ? 'step' : undefined} className={`flex flex-wrap items-center justify-between gap-2 px-2 py-2 ${current ? 'bg-brand-soft' : ''}`}>
                <div>
                  <p className="font-semibold text-ink">{step.name} <span className={`ml-2 text-sm ${current ? 'text-brand-deep' : 'font-normal text-muted'}`}>{current ? 'Paso actual' : label[step.state]}</span></p>
                  {current && <OnboardingCue {...cue} requested={requestedCue === cue.target}
                    onShow={() => setRequestedCue(cue.target)} onClose={() => setRequestedCue(undefined)} onExplore={() => act('explore')} />}
                </div>
                {(step.state === 'pending' || step.completedAction) && <div className="flex flex-wrap gap-2">{step.state === 'pending' ? step.action : step.completedAction}</div>}
              </li>
            })}
          </ol>
        </>}
        <div className="mt-4 flex flex-wrap gap-2">
          {view === 'welcome' && <Button fullWidth={false} disabled={busy} onClick={() => act('start', true)}>Empezar</Button>}
          {view === 'complete'
            ? <Button fullWidth={false} disabled={busy} onClick={() => act('acknowledge_completion')}>Continuar</Button>
            : <Button fullWidth={false} variant="outline" disabled={busy} onClick={() => act('dismiss')}>Ahora no</Button>}
        </div>
      </>}
      {retry && <div className="mt-3 flex flex-wrap items-center gap-2">
        <Alert tone="error">{retry.saving ? 'No se pudo guardar el avance.' : 'No se pudo cargar la guía.'}</Alert>
        <Button fullWidth={false} variant="outline" onClick={retry.run}>Reintentar</Button>
      </div>}
    </section>
  )
}
