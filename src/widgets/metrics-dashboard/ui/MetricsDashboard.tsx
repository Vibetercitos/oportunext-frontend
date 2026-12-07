import { useEffect, useState } from 'react'
import { describeError } from '@/shared/api'
import { metricsApi } from '../api/metrics-api'
import { defaultMetricsRange, type CountRate, type MetricsReport, validMetricsRange } from '../model/metrics'

const number = (value: number) => new Intl.NumberFormat('es-PE').format(value)
const percent = (value: number | null) => value === null ? 'Sin datos' : `${new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 }).format(value * 100)} %`
const limaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' })

function Metric({ title, value, detail }: { title: string; value: string; detail?: string }) {
  return <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
    <h3 className="text-sm font-semibold text-muted">{title}</h3>
    <p className="mt-2 font-display text-3xl font-extrabold text-ink">{value}</p>
    {detail && <p className="mt-2 text-sm text-muted">{detail}</p>}
  </div>
}

function Rate({ title, value, detail }: { title: string; value: CountRate; detail: string }) {
  return <Metric title={title} value={percent(value.rate)} detail={`${number(value.numerator)} / ${number(value.denominator)} · ${detail}`} />
}

function Demand({ title, items }: { title: string; items: Array<{ name: string; count: number }> }) {
  return <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
    <h3 className="font-display text-lg font-bold">{title}</h3>
    {items.length ? <ol className="mt-3 space-y-2">{items.slice(0, 8).map(item => <li key={item.name} className="flex justify-between gap-4 text-sm"><span>{item.name}</span><strong>{number(item.count)}</strong></li>)}</ol> : <p className="mt-3 text-sm text-muted">Sin convocatorias publicadas en este periodo.</p>}
  </div>
}

export function MetricsDashboard({ scope, organizations = [] }: {
  scope: 'manager' | 'admin'
  organizations?: Array<{ id: string; name: string }>
}) {
  const [draft, setDraft] = useState(defaultMetricsRange)
  const [range, setRange] = useState(defaultMetricsRange)
  const [organizationId, setOrganizationId] = useState<string | null>(null)
  const [report, setReport] = useState<MetricsReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const valid = validMetricsRange(draft.from, draft.to)
  const visitorRotationRelevant = (Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / 86_400_000 >= 30

  useEffect(() => {
    const controller = new AbortController()
    metricsApi.get(scope, range, organizationId, controller.signal).then(
      value => { setReport(value); setLoading(false) },
      cause => { if (!controller.signal.aborted) { setError(describeError(cause)); setLoading(false) } },
    )
    return () => controller.abort()
  }, [scope, range, organizationId])

  const n = report?.native
  const matching = n?.matching
  const coverage = (family: string): 'none' | 'partial' | 'full' => {
    const start = report?.availableFrom[family]
    if (!start) return 'none'
    const firstDay = limaDate.format(new Date(start))
    if (range.to < firstDay) return 'none'
    return range.from < firstDay ? 'partial' : 'full'
  }
  const coverageNotice = (family: string) => {
    const status = coverage(family)
    if (status === 'full') return null
    if (status === 'none') return 'Aún no se medía en este periodo.'
    return `La medición comenzó el ${new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' }).format(new Date(report!.availableFrom[family]))}. Los días anteriores no se midieron.`
  }

  return <div className="mx-auto max-w-7xl space-y-7">
    <header>
      <h1 className="font-display text-4xl font-extrabold">Métricas</h1>
      <p className="mt-2 text-muted">{scope === 'manager' ? 'Actividad de tu organización' : 'Actividad de la plataforma'}. Las fechas se interpretan en hora de Perú.</p>
    </header>
    <form onSubmit={event => { event.preventDefault(); if (valid) { setLoading(true); setError(null); setReport(null); setRange({ ...draft }) } }} className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4">
      <label className="grid gap-1 text-sm font-semibold">Desde<input type="date" value={draft.from} onChange={event => setDraft({ ...draft, from: event.target.value })} className="rounded-md border border-line p-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Hasta<input type="date" value={draft.to} onChange={event => setDraft({ ...draft, to: event.target.value })} className="rounded-md border border-line p-2" /></label>
      <button type="submit" disabled={!valid} className="rounded-md bg-brand px-5 py-2.5 font-semibold text-white disabled:opacity-50">Aplicar</button>
      {!valid && <p role="alert" className="text-sm text-danger-text">Elige hasta 90 días dentro de los últimos 12 meses.</p>}
      {scope === 'admin' && organizations.length > 0 && <label className="grid gap-1 text-sm font-semibold">Organización<select value={organizationId ?? ''} onChange={event => { setLoading(true); setError(null); setReport(null); setOrganizationId(event.target.value || null) }} className="rounded-md border border-line p-2"><option value="">Toda la plataforma</option>{organizations.map(org => <option key={org.id} value={org.id}>{org.name}</option>)}</select></label>}
    </form>
    {loading && <p role="status">Cargando métricas…</p>}
    {error && <p role="alert" className="rounded-xl bg-danger-soft p-4 text-danger-text">{error}</p>}
    {!loading && !error && n && <>
      <section aria-label="Difusión">
        <h2 className="mb-3 font-display text-2xl font-bold">Difusión</h2>
        {coverageNotice('views') && <p className="mb-3 text-sm text-muted">{coverageNotice('views')}</p>}
        {coverage('views') !== 'none' && <div className="grid gap-4 sm:grid-cols-2"><Metric title="Vistas del detalle" value={number(n.views)} /><Metric title="Visitantes únicos estimados" value={number(n.uniqueVisitors)} detail="Estimación por navegador con identificador de 30 días." /></div>}
        {visitorRotationRelevant && coverage('views') !== 'none' && <p className="mt-2 text-sm text-muted">En rangos mayores a 30 días, un mismo navegador puede contarse dos veces al rotar su identificador.</p>}
      </section>
      <section aria-label="Postulaciones y resultados">
        <h2 className="mb-3 font-display text-2xl font-bold">Postulaciones y resultados</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric title="Postulaciones enviadas" value={number(n.applications)} detail="Incluye las que luego se retiraron." />
          <Rate title="Tasa de aceptación" value={n.acceptance} detail="aceptadas / (aceptadas + rechazadas)" />
          <Rate title="Tasa de retiro" value={n.withdrawal} detail="retiradas / enviadas" />
          <Metric title="Pendientes o en revisión" value={number(n.applications - n.accepted - n.rejected - n.withdrawn)} />
        </div>
        <p className="mt-2 text-sm text-muted">Las tasas usan el estado actual de las postulaciones creadas en este periodo; un periodo pasado puede cambiar.</p>
      </section>
      <section aria-label="Perfiles demandados">
        <h2 className="mb-3 font-display text-2xl font-bold">Perfiles demandados</h2>
        <p className="mb-3 text-sm text-muted">Causas y habilidades pedidas en convocatorias publicadas, no datos de los postulantes.</p>
        <div className="grid gap-4 md:grid-cols-2"><Demand title="Causas" items={n.demand.causes} /><Demand title="Habilidades" items={n.demand.skills} /></div>
      </section>
      {matching && <section aria-label="Efectividad del matching">
        <h2 className="mb-3 font-display text-2xl font-bold">Efectividad del matching</h2>
        {coverageNotice('application_attribution') && <p className="mb-3 text-sm text-muted">{coverageNotice('application_attribution')}</p>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric title="Recomendaciones mostradas" value={number(matching.impressions)} />
          <Metric title="Clics" value={number(matching.clicks)} detail={`CTR: ${percent(matching.clickThrough.rate)}`} />
          {coverage('application_attribution') !== 'none' && <Metric title="Postulaciones atribuidas" value={number(matching.attributedApplications)} detail={`De clics: ${percent(matching.applicationConversion.rate)}`} />}
          {coverage('application_attribution') !== 'none' && <Metric title="Aceptaciones atribuidas" value={number(matching.attributedAcceptances)} detail={`De postulaciones atribuidas: ${percent(matching.acceptanceConversion.rate)}`} />}
        </div>
      </section>}
      {report?.external && <section aria-label="Oportunidades externas">
        <h2 className="mb-3 font-display text-2xl font-bold">Oportunidades externas</h2>
        {coverageNotice('views') && <p className="mb-3 text-sm text-muted">Vistas: {coverageNotice('views')}</p>}
        {coverageNotice('outbound_clicks') && <p className="mb-3 text-sm text-muted">Salidas: {coverageNotice('outbound_clicks')}</p>}
        <div className="grid gap-4 sm:grid-cols-3">{coverage('views') !== 'none' && <><Metric title="Vistas" value={number(report.external.views)} /><Metric title="Visitantes únicos estimados" value={number(report.external.uniqueVisitors)} /></>}{coverage('outbound_clicks') !== 'none' && <Metric title="Salidas al sitio oficial" value={number(report.external.outboundClicks)} />}</div>
        <p className="mt-2 text-sm text-muted">Las solicitudes externas ocurren en el sitio oficial y no se mezclan con las postulaciones de oXtunity.</p>
      </section>}
    </>}
  </div>
}
