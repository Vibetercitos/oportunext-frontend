import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { CATEGORY_META, CATEGORY_VALUES, categoryOf } from '@/entities/categoria'
import { OpportunityCard, type SearchResult } from '@/entities/convocatoria'
import { useSession } from '@/entities/session'
import { describeError, isApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Button, Chip, PageSpinner, SegmentedControl } from '@/shared/ui'
import { searchApi } from '../api/search-api'
import {
  apiQueryFrom,
  type BrowserPosition,
  filtersFrom,
  hasFilters,
  paramsFrom,
  type SearchFilters,
} from '../model/search-filters'
import { OpportunitiesMap } from './OpportunitiesMap'
import { SearchFiltersPanel } from './SearchFiltersPanel'

const PAGE_SIZE = 24
const MAP_PAGE_SIZE = 100

function firstNameFrom(email: string | undefined) {
  if (!email) return 'voluntario'
  const local = email.split('@')[0] ?? ''
  const first = local.split(/[._-]/)[0] ?? local
  return first ? first[0]!.toUpperCase() + first.slice(1) : 'voluntario'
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
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => filtersFrom(params), [params])
  const [text, setText] = useState(filters.q)
  const [shown, setShown] = useState(PAGE_SIZE)
  const position = useBrowserPosition(filters.near)
  const pageSize = filters.view === 'mapa' ? MAP_PAGE_SIZE : shown
  const query = apiQueryFrom(filters, position, pageSize)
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
    setShown(PAGE_SIZE)
    setParams(paramsFrom({ ...filters, ...changes }), { replace: true })
  }

  function submitText(event: FormEvent) {
    event.preventDefault()
    change({ q: text })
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
      ]}
      value={filters.view}
      onChange={(view) => change({ view })}
    />
  )

  const results =
    load.status === 'loading' || query === null ? (
      <PageSpinner fullScreen={false} label="Buscando convocatorias…" />
    ) : load.status === 'profile-missing' ? (
      <Alert tone="info">
        Para usar "cerca de mí" comparte tu ubicación con el navegador o completa el distrito en{' '}
        <Link to={ROUTES.profile} className="font-semibold underline">
          tu perfil
        </Link>
        .
      </Alert>
    ) : load.status === 'error' ? (
      <Alert tone="error">{load.message}</Alert>
    ) : result && result.items.length === 0 ? (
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
    setText('')
    setParams(paramsFrom({ ...filtersFrom(new URLSearchParams()), view: filters.view }))
  }

  return (
    <main className={`mx-auto px-5 py-8 ${filters.view === 'mapa' ? 'max-w-[1600px]' : 'max-w-7xl'}`}>
      <h1 className="font-display text-5xl font-extrabold leading-tight tracking-tight">
        Hola, {firstNameFrom(user?.email)}.{' '}
        {result ? (
          <>
            Hay{' '}
            <span className="text-brand">
              {result.total} {result.total === 1 ? 'forma' : 'formas'}
            </span>{' '}
            de ayudar{filters.near ? ' cerca de ti' : ''}.
          </>
        ) : (
          'Encuentra dónde ayudar.'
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

      <form role="search" onSubmit={submitText} className="mt-6 flex max-w-xl gap-2">
        <label htmlFor="search-text" className="sr-only">
          Buscar convocatorias
        </label>
        <input
          id="search-text"
          type="search"
          value={text}
          maxLength={100}
          onChange={(event) => setText(event.target.value)}
          placeholder="Busca por tema o habilidad: lectura, huertos, primeros auxilios…"
          className="focus-ring block min-h-11 w-full rounded-full border-[1.5px] border-line bg-surface px-5 text-[15px] outline-none focus:border-brand"
        />
        <Button type="submit" fullWidth={false}>
          Buscar
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Categorías" className="flex flex-wrap gap-2">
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <SearchFiltersPanel filters={filters} onChange={change} onClear={clear} nearStatus={nearStatus} />

        <section aria-label="Resultados" aria-busy={load.status === 'loading'}>
          {results ??
            (result &&
              (filters.view === 'mapa' ? (
                <OpportunitiesMap
                  items={result.items}
                  total={result.total}
                  reference={reference}
                  radiusKm={filters.near ? filters.radiusKm : null}
                />
              ) : (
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
                  {result.total > result.items.length && (
                    <div className="xl:col-span-2">
                      <Button variant="outline" onClick={() => setShown((n) => Math.min(n + PAGE_SIZE, 100))}>
                        Ver más convocatorias
                      </Button>
                    </div>
                  )}
                </div>
              )))}
        </section>
      </div>
    </main>
  )
}
