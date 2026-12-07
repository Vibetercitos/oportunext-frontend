import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { OpportunityCard, type OpportunitySummary } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { BRAND_TAGLINE, buttonClassName, GlobeSticker, Logo, Sparkle, Swoosh, WordSticker, XSticker } from '@/shared/ui'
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
  { left: 'Una beca', right: 'Tu esfuerzo', result: 'Un nuevo destino.', mark: 'text-cat-educacion' },
  { left: 'Investigación', right: 'Tu curiosidad', result: 'Un perfil que destaca.', mark: 'text-cat-salud' },
  { left: 'Una práctica', right: 'Tu talento', result: 'Experiencia real.', mark: 'text-cat-ambiente' },
] as const

/** The brand "×" as a big background shape. */
function BigX({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <path d="M7 17L24 34M25 16L7 34" stroke="currentColor" strokeWidth="9.5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

const STEPS = [
  { title: 'Explora', text: 'Busca becas, investigación, prácticas, escuelas de verano y voluntariados por tipo, país, fecha de cierre o cerca de ti. Sin crear una cuenta.' },
  { title: 'Postula', text: 'Completa tu perfil académico una vez. En las convocatorias de oXtunity postulas con un clic; en las de fuentes oficiales te llevamos a su sitio.' },
  { title: 'Planifica', text: 'Organiza tus postulaciones con el calendario de cierres y sigue cada una: te avisamos cuando la organización responde.' },
] as const

const MISSION_PILLARS = [
  {
    title: 'Todo en un solo lugar',
    text: 'Las becas, los fondos de investigación y las prácticas están repartidos en decenas de sitios. Los reunimos y los ordenamos por tipo, país y fecha de cierre.',
  },
  {
    title: 'Fuentes oficiales',
    text: 'Cada día revisamos las convocatorias de instituciones como DAAD, Erasmus Mundus, PRONABEC, Fundación Carolina y PROCIENCIA, y te llevamos a su página oficial para postular.',
  },
  {
    title: 'Fechas claras',
    text: 'Cada oportunidad muestra cuándo cierra. Si la fuente aún no publica la fecha del nuevo ciclo, te la mostramos como «cierre estimado» para que te prepares con tiempo.',
  },
] as const

/** Why oXtunity exists: the mission, in plain words. */
function Mission() {
  return (
    <section id="mision" aria-labelledby="mission-title" className="mx-auto max-w-[1200px] scroll-mt-6 px-6 pb-16 sm:px-10">
      <div className="relative overflow-hidden rounded-[28px] bg-brand-deep p-8 text-white md:p-12">
        <BigX className="absolute -bottom-24 -right-20 size-[360px] text-brand max-md:opacity-60" />
        <XSticker className="absolute right-10 top-8 hidden size-24 rotate-[8deg] lg:block" />
        <Sparkle className="absolute right-40 top-10 hidden size-5 text-brand-soft lg:block" />
        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <p className="font-display text-sm font-extrabold tracking-[0.2em] text-white/70 uppercase">Nuestra misión</p>
            <h2 id="mission-title" className="mt-3 font-display text-3xl leading-[1.08] font-extrabold tracking-tight md:text-[44px]">
              Que ningún estudiante pierda una oportunidad por no{' '}
              <span className="relative inline-block text-brand-soft">
                enterarse a tiempo
                <Swoosh className="absolute -bottom-2.5 left-0 h-3 w-full" />
              </span>
              .
            </h2>
            <p className="mt-7 max-w-xl text-lg text-white/85">
              Una beca, una pasantía de investigación o una escuela de verano pueden cambiar el rumbo de tu carrera. Pero muchas
              veces nos enteramos cuando ya cerraron. oXtunity existe para que dediques tu tiempo a prepararte y postular, no a
              buscar.
            </p>
            <p className="mt-4 max-w-xl text-white/70">
              Nace en la Universidad Nacional Mayor de San Marcos, como un proyecto de estudiantes para estudiantes.
            </p>
          </div>
          <ul className="grid content-start gap-4 lg:pt-20">
            {MISSION_PILLARS.map((pillar) => (
              <li key={pillar.title} className="rounded-[20px] bg-white/10 p-5">
                <h3 className="flex items-center gap-2 font-display text-lg font-extrabold">
                  <Times className="text-2xl leading-none" />
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-white/80">{pillar.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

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
          <a href="#mision" className="whitespace-nowrap px-2 text-sm font-semibold text-muted hover:text-ink max-md:hidden">
            Nuestra misión
          </a>
          <Link to={ROUTES.login} className={`${buttonClassName({ variant: 'ghost', size: 'sm', fullWidth: false })} whitespace-nowrap max-sm:hidden`}>
            Iniciar sesión
          </Link>
          <Link to={ROUTES.register} className={`${buttonClassName({ variant: 'primary', size: 'sm', fullWidth: false })} whitespace-nowrap`}>
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden bg-brand-deep text-white">
          <BigX className="absolute -right-24 -top-16 size-[520px] text-brand max-lg:-right-40 max-lg:opacity-60" />
          <div aria-hidden="true" className="absolute right-6 top-10 hidden h-[460px] w-[440px] lg:block xl:right-[max(1.5rem,calc((100vw-1200px)/2))]">
            <XSticker className="absolute right-6 top-4 size-40 rotate-[-8deg]" />
            <GlobeSticker className="absolute left-4 top-24 size-28 rotate-[6deg]" />
            <WordSticker underline className="absolute left-24 top-[230px] rotate-[-6deg] text-[44px]">
              Sueña.
              <br />
              Postula.
              <br />
              Crece.
            </WordSticker>
            <WordSticker tone="saffron" className="absolute bottom-6 right-2 rotate-[5deg] text-[30px]">
              Tu talento multiplica.
            </WordSticker>
            <Sparkle className="absolute right-52 top-6 size-7 text-cat-animales" />
            <Sparkle className="absolute bottom-28 left-2 size-5 text-brand-soft" />
            <Sparkle className="absolute right-4 top-56 size-4 text-brand-soft" />
          </div>
          <div className="relative mx-auto max-w-[1200px] px-6 py-20 sm:px-10 md:py-28">
            <p className="font-display text-base font-extrabold tracking-[0.2em] text-white/70 uppercase">
              Talento <Times /> Oportunidades
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl leading-[1.05] font-extrabold tracking-tight md:text-7xl">
              Multiplica tus{' '}
              <span className="relative inline-block text-brand-soft">
                posibilidades
                <Swoosh className="absolute -bottom-3 left-0 h-4 w-full" />
              </span>
              .
            </h1>
            <p className="mt-8 max-w-xl text-lg text-white/85">
              Becas, programas de investigación, prácticas, escuelas de verano y voluntariados para potenciar tu perfil
              académico, en un solo lugar. Encuentra tu próxima oportunidad, no te pierdas su cierre y postula.
            </p>
            <div className="mt-10 flex flex-wrap items-start gap-3">
              <Link to={ROUTES.search} className={`${buttonClassName({ variant: 'accent', size: 'lg', fullWidth: false })} rounded-full`}>
                Explorar oportunidades →
              </Link>
              <Link to={ROUTES.register} className={`${buttonClassName({ variant: 'secondary', size: 'lg', fullWidth: false })} rounded-full`}>
                Crear mi cuenta
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="La idea de oXtunity" className="mx-auto grid max-w-[1200px] gap-5 px-6 py-16 sm:px-10 md:grid-cols-3">
          {EQUATIONS.map((equation) => (
            <article key={equation.left} className="relative overflow-hidden rounded-[22px] border border-line bg-surface p-7">
              <BigX className={`absolute -right-5 -top-5 size-24 opacity-90 ${equation.mark}`} />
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

        <Mission />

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
            oXtunity · {BRAND_TAGLINE}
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
