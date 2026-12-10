import { useEffect, useRef, useState } from 'react'
import { generatePath, Link, useLocation, useParams } from 'react-router'
import { CATEGORY_META, categoryOf } from '@/entities/categoria'
import {
  FIELD_LABEL,
  FieldBadges,
  fieldsOf,
  MODALITY_LABEL,
  OpportunityCover,
  OPPORTUNITY_TYPE_LABEL,
  type OpportunityDetail,
  type SearchReference,
  TIME_SLOT_LABEL,
} from '@/entities/convocatoria'
import { applicationApi, ApplyButton } from '@/entities/application'
import { useSession } from '@/entities/session'
import { apiRequest, describeError, isApiError, metricsEvents } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, buttonClassName, MapView, PageSpinner } from '@/shared/ui'
import { detailApi } from '../api/detail-api'

const DAY = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const formatDate = (date: string) => DAY.format(new Date(`${date}T00:00:00Z`))
const REPORT_REASONS = {
  misleading: 'Información falsa o engañosa',
  charges_money: 'Cobro de dinero al postulante',
  inappropriate: 'Contenido inapropiado',
  expired: 'Convocatoria no vigente',
  other: 'Otro motivo',
} as const
type ReportReason = keyof typeof REPORT_REASONS

type Load =
  | { status: 'loading' }
  | { status: 'ready'; opportunity: OpportunityDetail }
  | { status: 'gone' }
  | { status: 'error'; message: string }

function Stat({ label, value, className }: { label: string; value: string; className: string }) {
  return (
    <div className={`min-h-24 rounded-[18px] p-4 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-1 font-display text-xl font-extrabold">{value}</p>
    </div>
  )
}

/** Public detail of a visible opportunity, from the search API. */

/** Outside the component: React Compiler does not support conditional values inside try/catch. */
function reportErrorMessage(error: unknown) {
  return isApiError(error, 'REPORT_ALREADY_EXISTS') ? 'Ya denunciaste esta convocatoria.' : describeError(error)
}
export function ConvocatoriaDetallePage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const reference = (location.state as { reference?: SearchReference | null } | null)?.reference ?? null
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [profileComplete, setProfileComplete] = useState<boolean | null>(null)
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [applyReadinessError, setApplyReadinessError] = useState<string | null>(null)
  const session = useSession()
  const viewedRoute = useRef<string | null>(null)
  const recommendationId = (location.state as { recommendationId?: string } | null)?.recommendationId ?? null
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState<ReportReason>('misleading')
  const [reportComment, setReportComment] = useState('')
  const [reportError, setReportError] = useState<string | null>(null)
  const [reportNotice, setReportNotice] = useState<string | null>(null)
  const [reporting, setReporting] = useState(false)

  async function submitReport() {
    if (!id || (reportReason === 'other' && !reportComment.trim())) return
    const comment = reportComment.trim() || undefined
    setReporting(true)
    setReportError(null)
    try {
      await apiRequest(`/opportunities/${id}/reports`, {
        method: 'POST', body: { reason: reportReason, comment },
      })
      setReportOpen(false)
      setReportNotice('Denuncia enviada. La convocatoria seguirá publicada hasta que el administrador la revise.')
    } catch (error) {
      setReportError(reportErrorMessage(error))
    }
    setReporting(false)
  }

  const isVisitor = session.status === 'anonymous'
  const returnTo = encodeURIComponent(location.pathname)

  useEffect(() => {
    if (!id || session.user?.role !== 'volunteer' || load.status !== 'ready' || load.opportunity.origin === 'external') return
    let cancelled = false
    Promise.all([
      apiRequest<{ isComplete: boolean }>('/perfil'),
      applicationApi.mineForOpportunity(id),
    ]).then(([profile, result]) => {
      if (cancelled) return
      setProfileComplete(profile.isComplete)
      setAlreadyApplied(result.application !== null)
    }).catch((error: unknown) => {
      if (!cancelled) setApplyReadinessError(describeError(error))
    })
    return () => { cancelled = true }
  }, [id, session.user?.role, load])

  useEffect(() => {
    const controller = new AbortController()
    detailApi.get(id, reference, controller.signal).then(
      (opportunity) => setLoad({ status: 'ready', opportunity }),
      (error) => {
        if (controller.signal.aborted) return
        setLoad(
          isApiError(error, 'NOT_FOUND') || isApiError(error, 'VALIDATION_ERROR')
            ? { status: 'gone' }
            : { status: 'error', message: describeError(error) },
        )
      },
    )
    return () => controller.abort()
  }, [id, reference])

  useEffect(() => {
    if (load.status !== 'ready' || !id) return
    const route = `${location.key}:${id}`
    if (viewedRoute.current === route) return
    viewedRoute.current = route
    const eventId = crypto.randomUUID()
    void metricsEvents.view(id, eventId).catch(() => undefined)
  }, [id, load.status, location.key])

  const back = (
    <Link to={ROUTES.search} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
      ← Volver a descubrir
    </Link>
  )

  if (load.status !== 'ready') {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        {back}
        <div className="mt-6">
          {load.status === 'loading' && <PageSpinner fullScreen={false} />}
          {load.status === 'gone' && (
            <Alert tone="info">
              Esta convocatoria ya no está disponible: se cerró o fue retirada.{' '}
              <Link to={ROUTES.search} className="font-semibold underline">
                Busca otras convocatorias
              </Link>
              .
            </Alert>
          )}
          {load.status === 'error' && <Alert tone="error">{load.message}</Alert>}
        </div>
      </main>
    )
  }

  const o = load.opportunity
  const isExternal = o.origin === 'external'
  const fields = isExternal ? fieldsOf(o) : []
  const officialUrl = o.officialUrl && /^https?:\/\//i.test(o.officialUrl) ? o.officialUrl : null
  const meta = o.category ? CATEGORY_META[categoryOf(o.category)] : null
  const images = [...(o.coverImage ? [o.coverImage] : []), ...o.gallery]
  const place = o.place ? `${o.place.district}, ${o.place.province}` : o.modality === 'remote' ? 'Virtual' : ''
  const slots = o.timeSlots.map((slot) => TIME_SLOT_LABEL[slot]).join(', ')
  const dates = o.startDate && o.endDate ? `${formatDate(o.startDate)} – ${formatDate(o.endDate)}` : '—'

  return (
    <main className="mx-auto max-w-[1360px] px-5 py-8">
      {back}

      <div className="relative mt-5">
        {images.length === 0 ? (
          <OpportunityCover opportunity={o} className="h-[370px] rounded-[26px] max-md:h-72">
            {meta && (
              <span className={`absolute left-5 top-5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
                <span className={`size-2 rounded-full ${meta.dot}`} /> {meta.label}
              </span>
            )}
          </OpportunityCover>
        ) : (
          <div className="grid h-[370px] grid-cols-[1.7fr_1fr] gap-3 max-md:h-auto max-md:grid-cols-1">
            <div className={`relative min-h-80 overflow-hidden rounded-[26px] ${meta?.gradient ?? 'bg-neutral-soft'}`}>
              {images[0] && <img src={images[0].url} alt="Imagen principal" className="absolute inset-0 size-full object-cover" />}
              <div className="absolute left-5 top-5 flex gap-2">
                {meta && (
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
                    <span className={`size-2 rounded-full ${meta.dot}`} /> {meta.label}
                  </span>
                )}
                {images.length > 1 && (
                  <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">{images.length} fotos</span>
                )}
              </div>
            </div>
            <div className="relative grid min-h-80 grid-cols-2 grid-rows-2 gap-3">
              {[1, 2, 3].map((index) =>
                images[index] ? (
                  <img
                    key={index}
                    src={images[index].url}
                    alt={`Foto ${index + 1} de la convocatoria`}
                    className={`size-full overflow-hidden rounded-[18px] object-cover ${index === 1 ? 'col-span-2' : ''}`}
                  />
                ) : (
                  <div key={index} className={`rounded-[18px] opacity-65 ${index === 1 ? 'col-span-2' : ''} ${meta?.gradient ?? 'bg-neutral-soft'}`} />
                ),
              )}
              {images.length > 4 && <span className="pointer-events-none absolute bottom-14 right-12 text-xl font-bold text-white">+{images.length - 4}</span>}
            </div>
          </div>
        )}

        <div className="relative z-10 mx-10 -mt-11 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-line bg-surface px-7 py-6 shadow-pop max-sm:mx-3">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-tight">{o.title}</h1>
            <p className="mt-2 text-muted">
              {isExternal ? (
                <span className="font-semibold text-ink">{o.institutionName ?? 'Institución externa'} · {OPPORTUNITY_TYPE_LABEL[o.type]}</span>
              ) : isVisitor ? (
                <span className="font-semibold text-ink">{o.organization?.name ?? 'Organización'}</span>
              ) : (
                <Link
                  to={generatePath(ROUTES.organizationDetail, { id: o.organization!.id })}
                  className="font-semibold text-ink hover:underline"
                >
                  {o.organization!.name}
                </Link>
              )}
              {place ? ` · ${place}` : ''}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_348px]">
        <div className="grid gap-5">
          {isExternal ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Tipo" value={OPPORTUNITY_TYPE_LABEL[o.type]} className="bg-brand text-white" />
            <Stat label="Financiamiento" value={o.funding === 'full' ? 'Completo' : o.funding === 'partial' ? 'Parcial' : o.funding === 'none' ? 'Sin financiamiento' : 'Consultar bases'} className="bg-cat-animales-soft text-cat-animales-text" />
            <Stat label="Destino" value={o.destinationCountry ?? 'Consultar bases'} className="bg-cat-ambiente-soft text-cat-ambiente-text" />
            <Stat label={o.deadlineEstimated ? 'Cierre estimado' : 'Cierre'} value={o.endDate ? formatDate(o.endDate) : 'Consultar bases'} className="bg-cat-cultura-soft text-cat-cultura-text" />
            {fields.length > 0 && (
              <div className="col-span-full flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
                <span className="text-sm font-semibold text-muted">Área</span>
                <FieldBadges fields={fields} />
              </div>
            )}
          </div> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat
              label="A qué distancia"
              value={o.distanceKm !== null ? `${o.distanceKm} km` : o.modality === 'remote' ? 'Remoto' : '—'}
              className="bg-brand text-white"
            />
            <Stat label="Horario" value={o.schedule ?? slots ?? '—'} className="bg-cat-animales-soft text-cat-animales-text" />
            <Stat label="Cupos" value={o.slots ? String(o.slots) : '—'} className="bg-cat-ambiente-soft text-cat-ambiente-text" />
            <Stat label="Cuándo" value={dates} className="bg-cat-cultura-soft text-cat-cultura-text" />
          </div>}

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">{isExternal ? 'Sobre esta oportunidad' : 'Lo que harás'}</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-muted">{o.description}</p>
            {!isExternal && <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold text-brand-deep">
              📍 {o.modality ? MODALITY_LABEL[o.modality] : ''}
              {slots ? ` · ${slots}` : ''}
            </span>}
          </section>

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">A quién buscan</h2>
            <p className="mt-1 text-sm text-muted">{isExternal ? o.eligibility ?? 'Consulta las bases oficiales para conocer los requisitos.' : 'Si tienes algo de esto, encajas. No hace falta todo.'}</p>
            {!isExternal && <div className="mt-4 flex flex-wrap gap-2">
              {o.skills.map((skill) => (
                <span key={skill} className="rounded-full border-[1.5px] border-line px-4 py-1.5 text-sm font-semibold">
                  {skill}
                </span>
              ))}
            </div>}
            {o.requirements && (
              <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
                <span className="font-bold text-ink">Requisitos:</span> {o.requirements}
              </p>
            )}
          </section>

          {o.point && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold">Dónde queda</h2>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${o.point.lat}&mlon=${o.point.lng}#map=17/${o.point.lat}/${o.point.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-semibold text-brand-deep hover:underline"
                >
                  Abrir en mapas
                </a>
              </div>
              <p className="mt-1 text-sm text-muted">
                {o.address}
                {o.place ? ` · ${o.place.district}, ${o.place.province}` : ''}
                {o.distanceKm !== null ? ` · a ${o.distanceKm} km de ti` : ''}
              </p>
              <MapView
                label="Mapa de la convocatoria"
                className="mt-4 h-64"
                center={o.point}
                marker={o.point}
                markerClassName={meta?.dot ?? 'bg-brand'}
              />
            </section>
          )}
        </div>

        <aside className="grid h-fit gap-4">
          <div className="rounded-[20px] bg-ink p-6 text-white">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-success-soft px-3 py-1 font-bold text-success-text">● Publicada</span>
              {!isExternal && <span className="text-white/70">{o.slots ? `${o.slots} cupos` : 'Cupos por confirmar'}</span>}
            </div>
            {isExternal ? (
              <div className="mt-5">
                {officialUrl ? <a href={officialUrl} target="_blank" rel="noopener noreferrer" className={buttonClassName({ variant: 'accent', size: 'lg', fullWidth: true })} onClick={() => { void metricsEvents.outboundClick(id, crypto.randomUUID()).catch(() => undefined) }}>Postular en el sitio oficial</a> : <p role="alert">El enlace oficial no está disponible.</p>}
                <p className="mt-3 text-sm text-white/70">La postulación y sus requisitos se gestionan en el sitio de la institución.</p>
              </div>
            ) : isVisitor ? (
              <>
                <div className="mt-5 grid gap-2">
                  <Link to={`${ROUTES.register}?from=${returnTo}`} className={buttonClassName({ variant: 'accent', size: 'lg', fullWidth: true })}>
                    Crea tu cuenta para postular
                  </Link>
                  <Link to={`${ROUTES.login}?from=${returnTo}`} className="text-center text-sm font-semibold text-white/80 hover:text-white hover:underline">
                    Ya tengo cuenta
                  </Link>
                </div>
                <p className="mt-3 text-sm leading-5 text-white/70">
                  Crear tu cuenta es gratis. Después vuelves aquí para postular.
                </p>
              </>
            ) : (
              <>
                <div className={`mt-5 ${profileComplete === false || applyReadinessError ? 'rounded-[18px] bg-surface p-4 text-ink' : ''}`}>
                  {applyReadinessError ? <p role="alert" className="text-sm text-danger-text">{applyReadinessError}</p> : id && <ApplyButton opportunityId={id} profileComplete={profileComplete} alreadyApplied={alreadyApplied} onApplied={() => setAlreadyApplied(true)} label="Postular ahora" recommendationId={recommendationId} />}
                </div>
                <p className="mt-3 text-sm leading-5 text-white/70">
                  Postulas con los datos de tu perfil. La organización verá tu perfil y tu CV.
                </p>
              </>
            )}
          </div>
          {isExternal && fields.length > 0 && (
            <nav aria-label="Más de esta área" className="rounded-[20px] border border-line bg-surface p-5">
              <p className="text-sm font-bold">{o.type === 'scholarship' ? 'Más becas de esta área' : 'Más oportunidades de esta área'}</p>
              <ul className="mt-3 grid gap-2">
                {fields.map((field) => (
                  <li key={field}>
                    <Link
                      to={`${ROUTES.search}?type=${o.type}&field=${field}`}
                      className="font-semibold text-brand-deep hover:underline"
                    >
                      {FIELD_LABEL[field]} →
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {!isVisitor && <button type="button" disabled={session.user?.role !== 'volunteer'} title={session.user?.role === 'volunteer' ? undefined : 'Inicia sesión como postulante para denunciar'} onClick={() => setReportOpen(true)} className="min-h-12 rounded-xl border border-danger/40 bg-surface text-sm font-semibold text-danger-text disabled:opacity-60">
            🚩 Denunciar
          </button>}
          {reportNotice && <p role="status" className="rounded-md bg-surface p-3 text-sm text-ink">{reportNotice}</p>}
        </aside>
      </div>
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="report-title" className="w-full max-w-md rounded-xl bg-surface p-6 shadow-pop">
            <h2 id="report-title" className="font-display text-2xl font-extrabold">Denunciar convocatoria</h2>
            <p className="mt-2 text-sm text-muted">El administrador revisará tu denuncia. No se mostrará tu identidad al gestor.</p>
            <label htmlFor="report-reason" className="mt-5 block text-sm font-semibold">Motivo</label>
            <select id="report-reason" value={reportReason} onChange={(event) => setReportReason(event.target.value as ReportReason)} className="focus-ring mt-2 min-h-11 w-full rounded-md border border-line bg-surface px-3">
              {Object.entries(REPORT_REASONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <label htmlFor="report-comment" className="mt-4 block text-sm font-semibold">Comentario {reportReason === 'other' ? '(obligatorio)' : '(opcional)'}</label>
            <textarea id="report-comment" value={reportComment} onChange={(event) => setReportComment(event.target.value)} maxLength={1000} className="focus-ring mt-2 min-h-24 w-full rounded-md border border-line bg-surface p-3" />
            {reportError && <p role="alert" className="mt-3 text-sm text-danger-text">{reportError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => { setReportOpen(false); setReportError(null) }} className="focus-ring rounded-md border border-line px-4 py-2.5 font-semibold">Cancelar</button>
              <button type="button" disabled={reporting || (reportReason === 'other' && !reportComment.trim())} onClick={submitReport} className="focus-ring rounded-md bg-danger px-4 py-2.5 font-semibold text-white disabled:opacity-50">Enviar denuncia</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
