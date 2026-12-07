import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { CATEGORY_META, CATEGORY_VALUES, categoryOf } from '@/entities/categoria'
import { OpportunityCard, type SearchResult } from '@/entities/convocatoria'
import { useSession } from '@/entities/session'
import { OnboardingPanel } from '@/features/onboarding'
import { describeError, isApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Button, Chip, PageSpinner, SegmentedControl } from '@/shared/ui'
import { searchApi } from '../api/search-api'
import {
  apiQueryFrom,
  type BrowserPosition,
  currentMonth,
  filtersFrom,
  hasFilters,
  paramsFrom,
  type SearchFilters,
} from '../model/search-filters'
import { DeadlineCalendar } from './DeadlineCalendar'
import { OpportunitiesMap } from './OpportunitiesMap'
import { RecommendedOpportunities } from './RecommendedOpportunities'
import { SearchFiltersPanel } from './SearchFiltersPanel'

const PAGE_SIZE = 12
const MAP_PAGE_SIZE = 100
/** The API maximum: a month of deadlines rarely has more. */
const CALENDAR_PAGE_SIZE = 100

function firstNameFrom(email: string | undefined) {
  if (!email) return 'estudiante'
  const local = email.split('@')[0] ?? ''
  const first = local.split(/[._-]/)[0] ?? local
  return first ? first[0]!.toUpperCase() + first.slice(1) : 'estudiante'
}

function visiblePages(current: number, total: number): number[] {
  return [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)
}

type Load =
  | { status: 'loading' }
  | { status: 'ready'; result: SearchResult }
  | { status: 'profile-missing' }
  | { status: 'error'; message: string }

/** Asks the browser once per activation; denied or failing → profile district. */
function useBrowserPosition(active: boolean): BrowserPosition | null {
  const [position, setPosition] = useState<BrowserPosition | null>(null)
  useEffect(() => {
    if (!active) return
    let cancelled = false
    const settle = (next: BrowserPosition) => !cancelled && setPosition(next)
    if (!('geolocation' in navigator)) {
      settle({ status: 'denied' })
    } else {
      settle({ status: 'pending' })
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => settle({ status: 'granted', lat: coords.latitude, lng: coords.longitude }),
        () => settle({ status: 'denied' }),
        { timeout: 10_000, maximumAge: 60_000 },
      )
    }
    return () => {
      cancelled = true
    }
  }, [active])
  return active ? position : null
}

/** "Descubrir": visible opportunities with filters, "cerca de mí", list and map. */
export function BuscarConvocatoriasPage() {
  const home = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const mapResults = useRef<HTMLElement>(null)
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const filters = filtersFrom(params)
  const [draftText, setDraftText] = useState<string | null>(null)
  const text = draftText ?? filters.q
  const position = useBrowserPosition(filters.near)
  const pageSize = filters.view === 'mapa' ? MAP_PAGE_SIZE : filters.view === 'calendario' ? CALENDAR_PAGE_SIZE : PAGE_SIZE
  const month = filters.month || currentMonth()
  const query = apiQueryFrom(filters.view === 'mapa' ? { ...filters, page: 1 } : filters, position, pageSize)
  const [load, setLoad] = useState<Load>({ status: 'loading' })

  useEffect(() => {
    if (query === null) return
    const controller = new AbortController()
    searchApi.search(query, controller.signal).then(
      (result) => setLoad({ status: 'ready', result }),
      (error) => {
        if (controller.signal.aborted) return
        setLoad(
          isApiError(error, 'PROFILE_LOCATION_MISSING')
            ? { status: 'profile-missing' }
            : { status: 'error', message: describeError(error) },
        )
      },
    )
    return () => controller.abort()
  }, [query])

  function change(changes: Partial<SearchFilters>) {
    setLoad({ status: 'loading' })
    setParams(paramsFrom({ ...filters, page: 1, ...changes }), { replace: true })
  }

  function submitText(event: FormEvent) {
    event.preventDefault()
    change({ q: text })
    setDraftText(null)
  }

  const result = load.status === 'ready' ? load.result : null
  const reference = result?.reference ?? null
  const nearStatus = !filters.near
    ? null
    : position?.status === 'pending'
      ? 'Buscando tu ubicación…'
      : reference?.source === 'browser'
        ? 'Desde tu ubicación de ahora.'
        : reference?.source === 'profile'
          ? `Desde ${reference.place}, el distrito de tu perfil.`
          : null

  const viewToggle = (
    <SegmentedControl
      label="Vista de resultados"
      options={[
        { label: 'Lista', value: 'lista' },
        { label: 'Mapa', value: 'mapa' },
        { label: 'Calendario', value: 'calendario' },
      ]}
      value={filters.view}
      onChange={(view) =>
        // The calendar is for scholarship deadlines: it starts with «Beca» selected.
        change(view === 'calendario' && filters.types.length === 0 ? { view, types: ['scholarship'] } : { view })
      }
    />
  )

  const results =
    load.status === 'loading' || query === null ? (
      <PageSpinner fullScreen={false} label="Buscando convocatorias…" />
    ) : load.status === 'profile-missing' ? (
      <Alert tone="info">
        {user ? (
          <>
            Para usar "cerca de mí" comparte tu ubicación con el navegador o completa el distrito en{' '}
            <Link to={ROUTES.profile} className="font-semibold underline">
              tu perfil
            </Link>
            .
          </>
        ) : (
          'Para usar "cerca de mí" comparte tu ubicación con el navegador.'
        )}
      </Alert>
    ) : load.status === 'error' ? (
      <Alert tone="error">{load.message}</Alert>
    ) : filters.view === 'calendario' ? null : result && result.items.length === 0 ? (
      <div className="rounded-xl border-[1.5px] border-dashed border-line bg-surface p-10 text-center">
        <p className="font-display text-xl font-extrabold">No encontramos convocatorias con estos filtros</p>
        {hasFilters(filters) && (
          <Button
            variant="outline"
            fullWidth={false}
            className="mt-4"
            onClick={() => setParams(paramsFrom({ ...filtersFrom(new URLSearchParams()), view: filters.view }))}
          >
            Limpiar filtros
          </Button>
        )}
      </div>
    ) : null

  const clear = () => {
    setDraftText(null)
    setLoad({ status: 'loading' })
    setParams(paramsFrom({ ...filtersFrom(new URLSearchParams()), view: filters.view }))
  }

  if (filters.view === 'mapa') {
    return (
      <main className="min-h-[calc(100vh-64px)] bg-surface">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          {user?.role === 'volunteer' && <OnboardingPanel role="volunteer" focusHome={() => mapResults.current?.focus()} focusDiscovery={() => mapResults.current?.focus()} />}
        </div>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-10">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => change({ modalities: filters.modalities.includes('in_person') ? [] : ['in_person'] })} className={`focus-ring rounded-full px-4 py-2 text-sm font-semibold ${filters.modalities.includes('in_person') ? 'bg-brand text-white' : 'border border-line bg-surface'}`}>Presencial</button>
            {filters.categories.map((category) => <span key={category} className="rounded-full border border-line px-4 py-2 text-sm">{CATEGORY_META[categoryOf(category)].label}</span>)}
            {filters.timeSlots.map((slot) => <span key={slot} className="rounded-full border border-line px-4 py-2 text-sm">{slot === 'weekends' ? 'Fines de semana' : slot === 'weekday_mornings' ? 'Mañanas' : slot === 'weekday_afternoons' ? 'Tardes' : 'Noches'}</span>)}
            <span className="ml-2 text-sm text-muted">Radio</span>
            <button type="button" onClick={() => change({ near: !filters.near })} aria-pressed={filters.near} className={`focus-ring rounded-full px-4 py-2 text-sm font-semibold ${filters.near ? 'bg-brand text-white' : 'border border-line bg-surface'}`}>{filters.radiusKm} km</button>
          </div>
          {viewToggle}
        </div>
        <section ref={mapResults} tabIndex={-1} aria-label="Resultados" aria-busy={load.status === 'loading'}>
          {results ?? (result && <OpportunitiesMap items={result.items} total={result.total} reference={reference} radiusKm={filters.near ? filters.radiusKm : null} />)}
        </section>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8">
      <h1 ref={home} tabIndex={-1} className="font-display text-5xl font-extrabold leading-tight tracking-tight">
        {user ? <>Hola, {firstNameFrom(user.email)}.{' '}</> : <>Descubre oportunidades.{' '}</>}
        {filters.view === 'calendario' ? (
          'Planifica tus postulaciones.'
        ) : result ? (
          <>
            Hay{' '}
            <span className="text-brand">
              {result.total} {result.total === 1 ? 'oportunidad' : 'oportunidades'}
            </span>{' '}
            {filters.near ? 'cerca de ti' : 'para ti'}.
          </>
        ) : (
          'Encuentra tu próxima oportunidad.'
        )}
      </h1>
      {reference && (
        <p className="mt-3 flex items-center gap-1.5 text-muted">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          {reference.source === 'browser' ? 'Tu ubicación de ahora' : `${reference.place} · el distrito de tu perfil`}
        </p>
      )}

      {user?.role === 'volunteer' && <OnboardingPanel role="volunteer" focusHome={() => home.current?.focus()} focusDiscovery={() => search.current?.focus()} />}
      <form data-onboarding-target="discover-search" role="search" onSubmit={submitText} className="mt-6 flex max-w-xl gap-2">
        <label htmlFor="search-text" className="sr-only">
          Buscar convocatorias
        </label>
        <input
          ref={search}
          id="search-text"
          type="search"
          value={text}
          maxLength={100}
          onChange={(event) => setDraftText(event.target.value)}
          placeholder="Busca por tema, carrera o país: maestría, Alemania, investigación…"
          className="focus-ring block min-h-11 w-full rounded-full border-[1.5px] border-line bg-surface px-5 text-[15px] outline-none focus:border-brand"
        />
        <Button type="submit" fullWidth={false}>
          Buscar
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Causas de voluntariado" className="flex flex-wrap gap-2">
          <Chip
            selected={filters.categories.length === 0}
            aria-pressed={filters.categories.length === 0}
            onClick={() => change({ categories: [] })}
          >
            Todas
          </Chip>
          {CATEGORY_VALUES.map((value) => {
            const meta = CATEGORY_META[categoryOf(value)]
            const selected = filters.categories.includes(value)
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  change({
                    categories: selected
                      ? filters.categories.filter((c) => c !== value)
                      : [...filters.categories, value],
                  })
                }
                className={`focus-ring inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                  selected ? `border-transparent ${meta.classes}` : 'border-line bg-surface text-muted hover:bg-paper'
                }`}
              >
                <span className={`size-2 rounded-full ${meta.dot}`} />
                {meta.label}
              </button>
            )
          })}
        </div>
        {viewToggle}
      </div>

      {user?.role === 'volunteer' && !hasFilters(filters) && filters.page === 1 && <RecommendedOpportunities />}

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <SearchFiltersPanel filters={filters} onChange={change} onClear={clear} nearStatus={nearStatus} />

        <section aria-label="Resultados" aria-busy={load.status === 'loading'}>
          {results ?? (result && filters.view === 'calendario' ? (
            <DeadlineCalendar
              month={month}
              items={result.items}
              total={result.total}
              onMonthChange={(next) => change({ month: next })}
            />
          ) : result && (
            <div className="grid gap-5 xl:grid-cols-2">
              {result.items.map((opportunity, index) => (
                <div key={opportunity.id} className={index === 0 ? 'xl:col-span-2' : ''}>
                  <OpportunityCard
                    opportunity={opportunity}
                    variant={index === 0 ? 'featured' : 'compact'}
                    reference={reference}
                  />
                </div>
              ))}
            </div>
          ))}
          {result && filters.view !== 'calendario' && result.total > PAGE_SIZE && (
            <nav aria-label="Paginación de convocatorias" className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <button type="button" disabled={filters.page === 1} onClick={() => change({ page: filters.page - 1 })} className="focus-ring min-h-10 rounded-xl border border-line bg-surface px-4 text-sm font-semibold disabled:opacity-40">Anterior</button>
              {visiblePages(filters.page, Math.ceil(result.total / PAGE_SIZE)).map((page, index, pages) => (
                <span key={page} className="inline-flex items-center gap-2">
                  {index > 0 && page - pages[index - 1]! > 1 && <span aria-hidden="true" className="px-1 text-muted">…</span>}
                  <button type="button" aria-label={`Página ${page}`} aria-current={filters.page === page ? 'page' : undefined} onClick={() => change({ page })} className={`focus-ring size-10 rounded-xl text-sm font-bold ${filters.page === page ? 'bg-ink text-white' : 'border border-line bg-surface text-ink hover:bg-paper'}`}>{page}</button>
                </span>
              ))}
              <button type="button" disabled={filters.page >= Math.ceil(result.total / PAGE_SIZE)} onClick={() => change({ page: filters.page + 1 })} className="focus-ring min-h-10 rounded-xl border border-line bg-surface px-4 text-sm font-semibold disabled:opacity-40">Siguiente</button>
            </nav>
          )}
        </section>
      </div>
    </main>
  )
}
