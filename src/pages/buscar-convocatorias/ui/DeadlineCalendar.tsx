import { generatePath, Link } from 'react-router'
import { OPPORTUNITY_TYPE_LABEL, type OpportunitySummary } from '@/entities/convocatoria'
import { ROUTES } from '@/shared/config'
import { shiftMonth } from '../model/search-filters'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MONTH = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const DAY = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const MAX_PER_DAY = 3

const utc = (date: string) => new Date(`${date}T00:00:00Z`)

export interface DeadlineCalendarProps {
  /** YYYY-MM. */
  month: string
  /** Opportunities that close this month, soonest first. */
  items: OpportunitySummary[]
  /** Items the month has beyond `items` (the API returns 100 at most). */
  total: number
  onMonthChange: (month: string) => void
}

/** Calendar of the deadlines of a month: a grid of days and an agenda below. */
export function DeadlineCalendar({ month, items, total, onMonthChange }: DeadlineCalendarProps) {
  const first = utc(`${month}-01`)
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  const offset = (first.getUTCDay() + 6) % 7
  const byDay = new Map<string, OpportunitySummary[]>()
  for (const item of items) {
    if (!item.endDate) continue
    byDay.set(item.endDate, [...(byDay.get(item.endDate) ?? []), item])
  }
  const title = MONTH.format(first)
  const detail = (id: string) => generatePath(ROUTES.opportunityDetail, { id })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold first-letter:uppercase">Cierres de {title}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onMonthChange(shiftMonth(month, -1))}
            className="focus-ring min-h-10 rounded-xl border border-line bg-surface px-4 text-sm font-semibold"
          >
            ← Mes anterior
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(shiftMonth(month, 1))}
            className="focus-ring min-h-10 rounded-xl border border-line bg-surface px-4 text-sm font-semibold"
          >
            Mes siguiente →
          </button>
        </div>
      </div>

      <div aria-hidden="true" className="hidden grid-cols-7 gap-2 md:grid">
        {WEEKDAYS.map((day) => (
          <p key={day} className="px-2 text-xs font-bold uppercase tracking-wide text-muted">
            {day}
          </p>
        ))}
        {Array.from({ length: offset }, (_, index) => (
          <div key={`empty-${index}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const date = `${month}-${String(index + 1).padStart(2, '0')}`
          const closing = byDay.get(date) ?? []
          return (
            <div
              key={date}
              className={`min-h-28 rounded-xl border p-2 ${closing.length ? 'border-brand/40 bg-brand-soft/40' : 'border-line bg-surface'}`}
            >
              <p className="text-sm font-bold text-ink">{index + 1}</p>
              <ul className="mt-1 space-y-1">
                {closing.slice(0, MAX_PER_DAY).map((item) => (
                  <li key={item.id}>
                    <Link
                      to={detail(item.id)}
                      tabIndex={-1}
                      title={item.title}
                      className="block truncate rounded-md bg-surface px-1.5 py-0.5 text-xs font-semibold text-brand-deep hover:underline"
                    >
                      {item.deadlineEstimated ? `≈ ${item.title}` : item.title}
                    </Link>
                  </li>
                ))}
                {closing.length > MAX_PER_DAY && (
                  <li className="px-1.5 text-xs text-muted">+{closing.length - MAX_PER_DAY} más</li>
                )}
              </ul>
            </div>
          )
        })}
      </div>

      {byDay.size === 0 ? (
        <div className="rounded-xl border-[1.5px] border-dashed border-line bg-surface p-8 text-center">
          <p className="font-display text-xl font-extrabold">Nada cierra en {title} con estos filtros</p>
          <p className="mt-2 text-sm text-muted">
            Prueba otro mes. Algunas becas no publican una fecha de cierre fija: las encuentras en la vista de lista.
          </p>
        </div>
      ) : (
        <section aria-label={`Agenda de cierres de ${title}`} className="space-y-4">
          {[...byDay.entries()].map(([date, closing]) => (
            <div key={date} className="rounded-xl border border-line bg-surface p-4">
              <h3 className="text-sm font-bold text-muted first-letter:uppercase">{DAY.format(utc(date))}</h3>
              <ul className="mt-2 space-y-2">
                {closing.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-baseline gap-x-2">
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-deep">
                      {OPPORTUNITY_TYPE_LABEL[item.type]}
                    </span>
                    <Link to={detail(item.id)} className="font-semibold text-ink hover:underline">
                      {item.title}
                    </Link>
                    <span className="text-sm text-muted">{item.organization?.name ?? item.institutionName ?? 'Institución externa'}</span>
                    {item.deadlineEstimated && (
                      <span
                        title="La fuente aún no publica la fecha de este año: repetimos la del ciclo anterior."
                        className="rounded-full border border-line px-2 py-0.5 text-xs font-semibold text-muted"
                      >
                        Cierre estimado
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {items.some((item) => item.deadlineEstimated) && (
            <p className="text-sm text-muted">
              ≈ Cierre estimado: la fuente aún no publica la fecha de este año y repetimos la del ciclo anterior. Confírmala
              en el sitio oficial.
            </p>
          )}
          {total > items.length && (
            <p className="text-sm text-muted">
              Mostramos los primeros {items.length} de {total} cierres. Usa los filtros para acotar.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
