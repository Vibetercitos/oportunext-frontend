import { useEffect, useState } from 'react'
import { FIELD_LABEL, FieldBadges, OPPORTUNITY_FIELDS, type OpportunityField, toggleField } from '@/entities/convocatoria'
import { describeError, type Page } from '@/shared/api'
import { Alert, Chip } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { confidenceLabel, type FieldReviewItem } from '../model/field-review'
import { AdminPagination } from './AdminPagination'
import { AdminShell } from './AdminShell'
import { AdminReportsSkeleton } from './AdminSkeleton'

const PAGE_SIZE = 10

/**
 * Review queue of the academic-field classifier (backend ADR-026): external
 * opportunities without a field or with low confidence. The administrator
 * fixes the field; a manual field never changes again.
 */
export function AdminAreasPage() {
  const [queue, setQueue] = useState<Page<FieldReviewItem> | null>(null)
  const [page, setPage] = useState(1)
  const [drafts, setDrafts] = useState<Record<string, OpportunityField[]>>({})
  const [hint, setHint] = useState<{ id: string; text: string } | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    adminApi
      .fieldReviewQueue(page, PAGE_SIZE)
      .then((result) => {
        if (cancelled) return
        setQueue(result)
        setDrafts(Object.fromEntries(result.items.map((item) => [item.id, item.fields])))
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [page])

  function choose(id: string, field: OpportunityField) {
    const next = toggleField(drafts[id] ?? [], field)
    if (next === null) {
      setHint({ id, text: 'Máximo 2 áreas. Quita una antes de elegir otra.' })
      return
    }
    setHint(field === 'any_field' && next.length === 1 ? { id, text: '«Abierta a todas las carreras» va sola.' } : null)
    setDrafts((current) => ({ ...current, [id]: next }))
  }

  async function save(item: FieldReviewItem) {
    const fields = drafts[item.id] ?? []
    if (fields.length === 0) return
    setSavingId(item.id)
    setError(null)
    setNotice(null)
    try {
      await adminApi.setOpportunityFields(item.id, fields)
    } catch (caught) {
      setError(describeError(caught))
      setSavingId(null)
      return
    }
    setQueue((current) =>
      current && { ...current, items: current.items.filter((i) => i.id !== item.id), total: current.total - 1 },
    )
    setNotice(`Área guardada: «${item.title}» → ${fields.map((f) => FIELD_LABEL[f]).join(', ')}.`)
    setSavingId(null)
  }

  return (
    <AdminShell wide>
      <div className="p-5 lg:p-8">
        <h1 className="flex flex-wrap items-center gap-3 font-display text-3xl font-extrabold">
          Áreas por revisar
          <span className="rounded-lg border border-line bg-surface px-2 py-1 font-mono text-sm font-semibold text-faint">
            {queue?.total ?? 0} pendientes
          </span>
        </h1>
        <p className="mt-1 text-muted">
          El clasificador dejó estas oportunidades sin área o con poca confianza. Lo que guardes aquí queda fijo.
        </p>
        {error && <Alert tone="error">{error}</Alert>}
        {notice && (
          <p role="status" className="mt-4 rounded-md bg-surface p-3 text-ink">
            {notice}
          </p>
        )}
        {!queue && !error && <AdminReportsSkeleton />}
        {queue?.items.length === 0 && (
          <p className="mt-6 rounded-xl border border-line bg-surface p-6 text-muted">No hay áreas por revisar.</p>
        )}

        {!!queue?.items.length && (
          <ul className="mt-7 grid gap-4" aria-label="Oportunidades por revisar">
            {queue.items.map((item) => {
              const draft = drafts[item.id] ?? []
              return (
                <li key={item.id} className="rounded-2xl border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-extrabold">
                        {item.officialUrl ? (
                          <a href={item.officialUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {item.title}
                          </a>
                        ) : (
                          item.title
                        )}
                      </h2>
                      <p className="mt-1 text-sm text-muted">{item.institution ?? 'Institución externa'}</p>
                    </div>
                    <span className="rounded-md bg-paper px-2 py-1 font-mono text-xs text-muted">
                      Confianza: {confidenceLabel(item.confidence)}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-muted">Sugerida:</span>
                    {item.fields.length ? <FieldBadges fields={item.fields} /> : <span className="text-muted">Sin área</span>}
                  </div>
                  <div role="group" aria-label={`Área de ${item.title}`} className="mt-4 flex flex-wrap gap-2">
                    {OPPORTUNITY_FIELDS.map((field) => (
                      <Chip
                        key={field}
                        selected={draft.includes(field)}
                        aria-pressed={draft.includes(field)}
                        onClick={() => choose(item.id, field)}
                      >
                        {FIELD_LABEL[field]}
                      </Chip>
                    ))}
                  </div>
                  {hint?.id === item.id && <p className="mt-2 text-sm text-warning-text">{hint.text}</p>}
                  <button
                    type="button"
                    disabled={draft.length === 0 || savingId === item.id}
                    onClick={() => void save(item)}
                    className="focus-ring mt-4 min-h-10 rounded-xl bg-brand px-5 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {savingId === item.id ? 'Guardando…' : 'Guardar área'}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {queue && queue.total > PAGE_SIZE && (
          <div className="mt-4 overflow-hidden rounded-xl border border-line">
            <AdminPagination page={page} pageSize={PAGE_SIZE} total={queue.total} onPageChange={setPage} />
          </div>
        )}
      </div>
    </AdminShell>
  )
}
