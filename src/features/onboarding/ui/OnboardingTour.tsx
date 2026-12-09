import { useEffect, useEffectEvent, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { Driver } from 'driver.js'
import { useSession } from '@/entities/session'
import { ROUTES } from '@/shared/config'
import { Alert, Button } from '@/shared/ui'
import { applyAction, readProgress, type Action, type OnboardingRole, type Progress } from '../api/onboarding-api'
import { TOUR_STEPS, stepMatchesPath } from '../model/tour-steps'
import { onboardingEnabled } from '../model/return'
import './onboarding-tour.css'

const HOME: Record<OnboardingRole, string> = { volunteer: ROUTES.search, manager: ROUTES.myOpportunities }

function loadDriver() {
  return Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])
}

function isAllowedTourTarget(node: EventTarget | null, target: string, onStepRoute: boolean): boolean {
  if (!(node instanceof Element)) return false
  if (node.closest('[data-onboarding-guide]')) return true
  return onStepRoute && !!node.closest(`[data-onboarding-target="${target}"]`)
}

async function applyActions(actions: Action[]): Promise<Progress> {
  let next: Progress | undefined
  for (const action of actions) next = await applyAction(action, new AbortController().signal)
  return next!
}

function Spotlight({ target }: { target: string }) {
  useEffect(() => {
    let cancelled = false
    let tour: Driver | undefined
    let element: Element | null = null
    let observer: MutationObserver | undefined

    function findTarget() {
      const next = document.querySelector(`[data-onboarding-target="${target}"]`)
      if (!next || !next.getClientRects().length || next === element) return
      element?.classList.remove('onboarding-highlight')
      element = next
      element.classList.add('onboarding-highlight')
      element.scrollIntoView({ block: 'center', behavior: 'smooth' })
      observer?.disconnect()
      void loadDriver().then(([{ driver }]) => {
        if (cancelled || !element?.isConnected) return
        tour = driver({
          allowPageInteraction: false,
          allowedElements: '[data-onboarding-guide]',
          allowKeyboardControl: false,
          allowClose: false,
          overlayClickBehavior: 'none',
          overlayColor: '#1a1a1f',
          overlayOpacity: 0.13,
          animate: false,
          scrollIntoView: false,
          focus: 'none',
          stagePadding: 8,
        })
        tour.highlight({ element })
      }).catch(() => {
        // The visible outline and the guide card still work without the enhancement.
      })
    }

    findTarget()
    if (!element) {
      observer = new MutationObserver(findTarget)
      observer.observe(document.body, { childList: true, subtree: true })
    }
    return () => {
      cancelled = true
      observer?.disconnect()
      tour?.destroy()
      element?.classList.remove('onboarding-highlight')
    }
  }, [target])
  return null
}

export function OnboardingTour() {
  const { status, user } = useSession()
  if (!onboardingEnabled() || status !== 'authenticated' || !user || user.needsName
    || (user.role !== 'volunteer' && user.role !== 'manager')
    || (user.role === 'manager' && !user.organization)) return null
  const role = user.role
  return <Tour key={`${user.id}:${role}:${user.organization?.id ?? ''}`} role={role} />
}

function Tour({ role }: { role: OnboardingRole }) {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [progress, setProgress] = useState<Progress>()
  const [welcome, setWelcome] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [reload, setReload] = useState(0)
  const home = pathname === HOME[role]
  const active = progress && !progress.tourPaused && !progress.tourFinished
  const index = Math.min(3, Math.max(0, progress?.tourStep ?? 0))
  const step = TOUR_STEPS[role][index]!
  const onStepRoute = stepMatchesPath(role, index, pathname)

  useEffect(() => {
    if (!active || welcome) return
    const blockOutside = (event: Event) => {
      if (isAllowedTourTarget(event.target, step.target, onStepRoute)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const keepFocusInTour = (event: FocusEvent) => {
      if (isAllowedTourTarget(event.target, step.target, onStepRoute)) return
      document.querySelector<HTMLElement>('[data-onboarding-guide] button:not(:disabled)')?.focus()
    }
    const blockKeyOutside = (event: KeyboardEvent) => {
      if (event.key === 'Tab' || isAllowedTourTarget(event.target, step.target, onStepRoute)) return
      blockOutside(event)
    }
    document.addEventListener('pointerdown', blockOutside, true)
    document.addEventListener('click', blockOutside, true)
    document.addEventListener('submit', blockOutside, true)
    document.addEventListener('keydown', blockKeyOutside, true)
    document.addEventListener('focusin', keepFocusInTour, true)
    return () => {
      document.removeEventListener('pointerdown', blockOutside, true)
      document.removeEventListener('click', blockOutside, true)
      document.removeEventListener('submit', blockOutside, true)
      document.removeEventListener('keydown', blockKeyOutside, true)
      document.removeEventListener('focusin', keepFocusInTour, true)
    }
  }, [active, welcome, step.target, onStepRoute])

  useEffect(() => {
    if (!home) return
    const controller = new AbortController()
    void (async () => {
      const current = await readProgress(controller.signal)
      if (controller.signal.aborted) return
      const next = current.welcomeEligible && !current.tourFinished
        ? await applyAction('claim_welcome', controller.signal) : current
      if (controller.signal.aborted) return
      setError(undefined)
      setProgress(next)
      if (next.welcomeGranted) setWelcome(true)
      if (next.status === 'in_progress' && !next.tourFinished) {
        setProgress(await applyAction('reconcile', controller.signal))
      }
    })().catch(() => { if (!controller.signal.aborted) setError('No pudimos cargar la guía.') })
    return () => controller.abort()
  }, [home, role, pathname, reload])

  function act(actions: Action[], destination?: string) {
    if (busy) return
    setBusy(true)
    setError(undefined)
    void applyActions(actions).then((next) => {
      setProgress(next)
      setBusy(false)
      if (destination && (destination !== pathname || search)) navigate(destination)
    }, () => {
      setError('No pudimos guardar tu avance. Inténtalo de nuevo.')
      setBusy(false)
    })
  }

  const start = () => {
    setWelcome(false)
    const statusAction: Action[] = progress?.status === 'not_started' ? ['start']
      : progress?.status === 'dismissed' ? ['resume'] : []
    void act([...statusAction, 'tour_resume'], TOUR_STEPS[role][index]!.path)
  }
  const next = () => {
    const nextStep = TOUR_STEPS[role][index + 1]
    const actions: Action[] = [index === 3 ? 'tour_finish' : 'tour_next']
    void act(actions, nextStep?.path)
  }
  const previous = () => void act(['tour_back'], TOUR_STEPS[role][index - 1]?.path)
  const pause = () => { setWelcome(false); void act(['tour_pause']) }

  const followNewOpportunity = useEffectEvent(() => {
    void act(['tour_next'])
  })

  // Opening + Nueva is a real navigation. Follow it instead of sending the user back.
  useEffect(() => {
    let current = true
    if (role === 'manager' && active && index === 1 && pathname === ROUTES.newOpportunity) {
      queueMicrotask(() => { if (current) followNewOpportunity() })
    }
    return () => { current = false }
  }, [pathname, role, active, index])

  const explore = useEffectEvent(() => {
    if (role === 'volunteer' && active && index === 0 && progress?.role === 'volunteer' && progress.steps.explore_opportunities === 'pending') {
      void act(['explore'])
    }
  })
  useEffect(() => {
    if (role !== 'volunteer' || !active || index !== 0 || !onStepRoute) return
    const search = document.querySelector('[data-onboarding-target="tour-search"]')
    if (!search) return
    search.addEventListener('click', explore)
    search.addEventListener('submit', explore)
    return () => { search.removeEventListener('click', explore); search.removeEventListener('submit', explore) }
  }, [role, active, index, onStepRoute, pathname])

  if (!home && !active) return null
  if (progress?.tourFinished) return null
  if (!progress && !error) return null

  const title = welcome ? 'Descubre oXtunity paso a paso' : active ? step.title : 'Primeros pasos'
  const description = welcome
    ? role === 'volunteer'
      ? 'Te mostraremos cómo descubrir oportunidades, preparar tu perfil y seguir tus postulaciones.'
      : 'Te mostraremos cómo presentar tu organización, preparar una convocatoria y seguir su actividad.'
    : active ? step.description : 'Recorre las funciones principales a tu ritmo. Puedes salir y retomar la guía cuando quieras.'

  return (
    <>
      {active && onStepRoute && <Spotlight key={`${step.target}:${search}`} target={step.target} />}
      {!welcome && !active && !error ? (
        <button type="button" onClick={start} className="focus-ring fixed bottom-5 right-5 z-[2147483647] rounded-full bg-brand px-5 py-3 text-sm font-bold text-white shadow-pop">
          Primeros pasos
        </button>
      ) : (
        <section aria-label="Guía de inicio" aria-live="polite" data-onboarding-guide className="fixed bottom-4 right-4 z-[2147483647] max-h-[70dvh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-brand/30 bg-surface p-5 text-ink shadow-pop" role="region">
          {active && <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-deep">Paso {index + 1} de {TOUR_STEPS[role].length}</p>}
          <h2 className="font-display text-xl font-extrabold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          {active && !onStepRoute && <p className="mt-2 text-xs text-muted">Abre esta pantalla para ver el control señalado.</p>}
          {error && <div className="mt-3"><Alert tone="error">{error}</Alert></div>}
          <div className="mt-4 flex flex-wrap gap-2">
            {!progress ? <Button fullWidth={false} onClick={() => setReload((current) => current + 1)}>Reintentar</Button> : welcome || !active ? <Button fullWidth={false} disabled={busy} onClick={start}>Empezar recorrido</Button> : <>
              {!onStepRoute && <Button fullWidth={false} disabled={busy} onClick={() => navigate(step.path)}>{step.destination}</Button>}
              {role === 'manager' && index === 0 && onStepRoute && progress.role === 'manager' && progress.steps.organization_profile === 'pending' &&
                <Button fullWidth={false} variant="outline" disabled={busy} onClick={() => void act(['review_organization'])}>Marcar perfil como revisado</Button>}
              {index > 0 && <Button fullWidth={false} variant="outline" disabled={busy} onClick={previous}>Atrás</Button>}
              {onStepRoute && <Button fullWidth={false} disabled={busy} onClick={next}>{index === 3 ? 'Terminar recorrido' : 'Siguiente'}</Button>}
            </>}
            {progress && (!active || index < TOUR_STEPS[role].length - 1) && <Button fullWidth={false} variant="outline" disabled={busy} onClick={pause}>Ahora no</Button>}
          </div>
        </section>
      )}
    </>
  )
}
