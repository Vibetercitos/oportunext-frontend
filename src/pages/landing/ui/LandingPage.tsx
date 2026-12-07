import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { OpportunityCard, type OpportunitySummary } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { BRAND_TAGLINE, buttonClassName, Logo } from '@/shared/ui'
import { latestApi } from '../api/latest-api'

const LATEST_COUNT = 3

/** The "×" of the brand: the operator that multiplies, always in saffron. */
function Times({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`text-cat-animales ${className}`}>
      ×
    </span>
  )
}

const EQUATIONS = [
  { left: 'Una beca', right: 'Tu esfuerzo', result: 'Un nuevo destino.', arch: 'bg-cat-educacion' },
  { left: 'Investigación', right: 'Tu curiosidad', result: 'Un perfil que destaca.', arch: 'bg-cat-salud' },
  { left: 'Una práctica', right: 'Tu talento', result: 'Experiencia real.', arch: 'bg-cat-ambiente' },
] as const

const STEPS = [
  { title: 'Explora', text: 'Busca becas, investigación, prácticas, escuelas de verano y voluntariados por tipo, país, fecha de cierre o cerca de ti. Sin crear una cuenta.' },
  { title: 'Postula', text: 'Completa tu perfil académico una vez. En las convocatorias de oXtunity postulas con un clic; en las de fuentes oficiales te llevamos a su sitio.' },
  { title: 'Planifica', text: 'Organiza tus postulaciones con el calendario de cierres y sigue cada una: te avisamos cuando la organización responde.' },
] as const

/** Newest opportunities; the section hides itself if there are none or the API fails. */
function LatestOpportunities() {
  const [items, setItems] = useState<OpportunitySummary[] | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    latestApi.get(LATEST_COUNT, controller.signal).then(
      (result) => setItems(result.items),
      () => !controller.signal.aborted && setItems([]),
    )
    return () => controller.abort()
  }, [])

  if (!items || items.length === 0) return null
  return (
    <section aria-labelledby="latest-title" className="mx-auto max-w-[1200px] px-6 py-16 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="latest-title" className="font-display text-3xl font-extrabold tracking-tight">
          Convocatorias abiertas ahora
        </h2>
        <Link to={ROUTES.search} className="font-semibold text-brand-deep hover:underline">
          Ver todas →
        </Link>
      </div>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {items.map((opportunity) => (
          <li key={opportunity.id}>
            <OpportunityCard opportunity={opportunity} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Home of a visitor without a session: what oXtunity is, with real opportunities. */
export function LandingPage() {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="mx-auto flex max-w-[1200px] items-center gap-4 px-6 py-5 sm:px-10">
        <Logo />
        <nav aria-label="Cuenta" className="ml-auto flex items-center gap-3">
          <Link to={ROUTES.login} className={`${buttonClassName({ variant: 'ghost', size: 'sm', fullWidth: false })} whitespace-nowrap max-sm:hidden`}>
            Iniciar sesión
          </Link>
          <Link to={ROUTES.register} className={`${buttonClassName({ variant: 'primary', size: 'sm', fullWidth: false })} whitespace-nowrap`}>
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden bg-admin-panel text-white">
          <span aria-hidden="true" className="absolute -right-6 top-16 h-[220px] w-[120px] rounded-t-full bg-cat-educacion max-lg:hidden" />
          <span aria-hidden="true" className="absolute right-[150px] top-[150px] h-[170px] w-[120px] rounded-t-full bg-cat-animales max-lg:hidden" />
          <span aria-hidden="true" className="absolute right-[40px] top-[280px] h-[140px] w-[100px] rounded-t-full bg-cat-alimentacion max-lg:hidden" />
          <div className="relative mx-auto max-w-[1200px] px-6 py-20 sm:px-10 md:py-28">
            <p className="font-display text-lg font-extrabold tracking-[0.2em] text-white/70 uppercase">
              Talento <Times /> Oportunidades
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl leading-[1.05] font-extrabold tracking-tight md:text-7xl">
              {BRAND_TAGLINE}.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">
              Becas, programas de investigación, prácticas, escuelas de verano y voluntariados para potenciar tu perfil
              académico, en un solo lugar. Encuentra tu próxima oportunidad, no te pierdas su cierre y postula.
            </p>
            <div className="mt-10 flex flex-wrap items-start gap-3">
              <Link to={ROUTES.search} className={buttonClassName({ variant: 'accent', size: 'lg', fullWidth: false })}>
                Explorar convocatorias
              </Link>
              <Link to={ROUTES.register} className={buttonClassName({ variant: 'secondary', size: 'lg', fullWidth: false })}>
                Crear mi cuenta
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="La idea de oXtunity" className="mx-auto grid max-w-[1200px] gap-5 px-6 py-16 sm:px-10 md:grid-cols-3">
          {EQUATIONS.map((equation) => (
            <article key={equation.left} className="relative overflow-hidden rounded-[22px] border border-line bg-surface p-7">
              <span aria-hidden="true" className={`absolute -right-4 -top-6 h-24 w-16 rounded-t-full opacity-90 ${equation.arch}`} />
              <p className="font-display text-2xl leading-tight font-extrabold uppercase">
                {equation.left}
                <br />
                <Times className="text-4xl" />
                <span className="sr-only"> por </span>
                <br />
                {equation.right}
              </p>
              <p className="mt-4 font-semibold text-muted">{equation.result}</p>
            </article>
          ))}
        </section>

        <LatestOpportunities />

        <section aria-labelledby="steps-title" className="mx-auto max-w-[1200px] px-6 pb-16 sm:px-10">
          <h2 id="steps-title" className="font-display text-3xl font-extrabold tracking-tight">
            Cómo funciona
          </h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-[22px] bg-surface p-7">
                <span className="font-display text-4xl font-extrabold text-brand">{index + 1}</span>
                <h3 className="mt-2 font-display text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-[1200px] px-6 pb-20 sm:px-10">
          <div className="rounded-[22px] border border-line bg-surface p-8 md:flex md:items-center md:justify-between md:gap-8">
            <div>
              <h2 className="font-display text-2xl font-extrabold">¿Eres una organización?</h2>
              <p className="mt-2 max-w-xl text-muted">
                Publica tus convocatorias y gestiona a tus postulantes desde un solo lugar. Escríbenos y te damos acceso.
              </p>
            </div>
            <a href="mailto:soporte@oxtunity.com?subject=Quiero%20publicar%20convocatorias%20en%20oXtunity" className={`${buttonClassName({ variant: 'dark', size: 'lg', fullWidth: false })} mt-5 md:mt-0`}>
              Escríbenos
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-6 text-sm text-muted sm:px-10">
          <span>
            o<Times />tunity · {BRAND_TAGLINE}
          </span>
          <nav aria-label="Legal" className="flex flex-wrap gap-4">
            <Link to={ROUTES.privacy} className="hover:text-ink">Privacidad</Link>
            <Link to={ROUTES.terms} className="hover:text-ink">Términos</Link>
            <a href="mailto:soporte@oxtunity.com" className="hover:text-ink">
              soporte@oxtunity.com
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
