import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react'
import type { Driver } from 'driver.js'
import './onboarding-cue.css'

export type Cue = { target: string; title: string; description: string }

const floatingWidth = '(min-width: 64rem)'
const canFloat = () => matchMedia(floatingWidth).matches
function subscribeToWidth(callback: () => void) {
  const media = matchMedia(floatingWidth)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

/** Loads driver.js on demand. Outside the component: React Compiler does not compile import(). */
function loadDriver() {
  return Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])
}

/** The cue explains the next action; only the guide API confirms progress. */
export function OnboardingCue({ target, title, description, requested, onShow, onClose, onExplore }: Cue & {
  requested: boolean; onShow: () => void; onClose: () => void; onExplore: () => void
}) {
  const explore = useEffectEvent(() => onExplore?.())
  const showButton = useRef<HTMLButtonElement>(null)
  const close = useEffectEvent(() => {
    if (document.activeElement?.closest('.onboarding-cue')) showButton.current?.focus()
    onClose()
  })
  const floating = useSyncExternalStore(subscribeToWidth, canFloat)
  useEffect(() => {
    const element = document.querySelector(`[data-onboarding-target="${target}"]`)
    if (!element?.getClientRects().length || element.checkVisibility?.() === false) return

    let cancelled = false
    let tour: Driver | undefined
    const form = target === 'discover-search' && element instanceof HTMLFormElement ? element : null
    function onSearch(event: Event) {
      if (event.type === 'submit' || event.target instanceof HTMLInputElement) explore()
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && tour?.isActive()) close()
    }

    form?.addEventListener('click', onSearch)
    form?.addEventListener('submit', onSearch)

    if (floating && requested) void loadDriver().then(([{ driver }]) => {
      if (cancelled || !element.isConnected) return
      tour = driver({
        allowPageInteraction: true,
        allowKeyboardControl: false,
        overlayColor: '#1a1a1f',
        overlayOpacity: 0.16,
        animate: false,
        scrollIntoView: false,
        focus: 'none',
        popoverClass: 'onboarding-cue',
        onPopoverRender({ wrapper, closeButton }) {
          wrapper.removeAttribute('aria-modal')
          closeButton.setAttribute('aria-label', 'Cerrar indicación')
        },
        onCloseClick: close,
      })
      const atPageHeading = target === 'new-opportunity'
      tour.highlight({ element, popover: { title, description, showButtons: ['close'], side: atPageHeading ? 'bottom' : 'right', align: atPageHeading ? 'end' : 'center' } })
      document.addEventListener('keydown', dismiss)
    }).catch(() => {
      tour?.destroy() // The in-page steps remain available if the enhancement cannot load.
    })

    return () => {
      cancelled = true
      document.removeEventListener('keydown', dismiss)
      form?.removeEventListener('click', onSearch)
      form?.removeEventListener('submit', onSearch)
      tour?.destroy()
    }
  }, [target, title, description, floating, requested])

  return <div className="mt-1 max-w-lg text-sm text-muted">
    <p>{description}</p>
    {floating && <button ref={showButton} type="button" aria-pressed={requested} className="focus-ring mt-1 inline-flex rounded py-1 font-semibold text-brand-deep underline underline-offset-4" onClick={requested ? onClose : onShow}>Muéstrame dónde</button>}
  </div>
}
