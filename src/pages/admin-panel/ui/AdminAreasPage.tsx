import { useEffect, useState } from 'react'
import { FIELD_LABEL, FieldBadges, OPPORTUNITY_FIELDS, type OpportunityField } from '@/entities/convocatoria'
import { describeError, type Page } from '@/shared/api'
import { Alert } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { confidenceLabel, type FieldReviewItem, sourceLabel } from '../model/field-review'
import { AdminPagination } from './AdminPagination'
import { AdminShell } from './AdminShell'

const PAGE_SIZE = 20

/** Correction of one row: the main field and, optionally, a second one. */
interface Draft {
  main: OpportunityField | ''
  second: OpportunityField | ''
  showSecond: boolean
}

function draftOf(item: FieldReviewItem): Draft {
  return { main: item.fields[0] ?? '', second: item.fields[1] ?? '', showSecond: item.fields.length > 1 }
}

function fieldsOfDraft(draft: Draft): OpportunityField[] {
  if (!draft.main) return []
  return draft.main !== 'any_field' && draft.second ? [draft.main, draft.second] : [draft.main]
}

const selectClass =
  'focus-ring h-9 w-full max-w-[220px] rounded-lg border border-line bg-surface px-2 text-sm text-ink'

/**
 * Review queue of the academic-field classifier (backend ADR-026), as a table
 * with the same skeleton as «Convocatorias»: external opportunities without a
 * field or with low confidence. A saved field is manual and never changes again.
 */
export function AdminAreasPage() {
  const [queue, setQueue] = useState<Page<FieldReviewItem> | null>(null)
  const [page, setPage] = useState(1)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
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
        setDrafts(Object.fromEntries(result.items.map((item) => [item.id, draftOf(item)])))
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [page])

  const modelVersion = queue?.items.find((item) => item.modelVersion)?.modelVersion ?? null

  function update(id: string, changes: Partial<Draft>) {
    setDrafts((current) => {
      const next = { ...current[id], ...changes } as Draft
      // The guide: «Abierta a todas» goes alone, and the second field is never the main one.
      if (next.main === 'any_field' || next.second === next.main) Object.assign(next, { second: '', showSecond: false })
      return { ...current, [id]: next }
    })
  }

  async function save(item: FieldReviewItem) {
    const fields = fieldsOfDraft(drafts[item.id] ?? draftOf(item))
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
      <header className="flex min-h-[68px] flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-7 py-4">
        <h1 className="flex items-center gap-3 font-display text-[25px] font-extrabold tracking-tight text-ink">
          Revisión de áreas
          {queue && (
            <span className="rounded-md bg-paper px-2 py-1 font-mono text-sm font-medium tracking-normal text-faint">
              {queue.total} pendientes
            </span>
          )}
        </h1>
        {modelVersion && (
          <span className="rounded-md border border-line bg-paper px-2 py-1 font-mono text-xs text-faint">
            Modelo {modelVersion}
          </span>
        )}
      </header>
      <div className="flex min-h-[52px] flex-wrap items-center gap-2 border-b border-line bg-surface px-7 py-2 text-sm text-muted">
        <span>Convocatorias que el modelo dejó sin área o con poca confianza.</span>
        <span className="rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-text">
          Lo que corrijas queda como manual: ni el clasificador ni la ingesta lo cambian
        </span>
      </div>
      {error && (
        <div className="px-7 pt-4">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      {notice && (
        <p role="status" className="mx-7 mt-4 rounded-md bg-surface p-3 text-sm text-ink">
          {notice}
        </p>
      )}
      {!queue && !error && <p className="px-7 py-12 text-center text-muted">Cargando…</p>}
      {queue && (
        <div className="overflow-x-auto bg-surface">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead className="border-b border-line text-xs font-bold text-faint">
              <tr>
                <th className="w-[28%] px-7 py-3">Convocatoria</th>
                <th className="w-[13%] px-3 py-3">Fuente</th>
                <th className="w-[17%] px-3 py-3">Sugerencia del modelo</th>
                <th className="w-[12%] px-3 py-3">Confianza</th>
                <th className="px-3 py-3">Área correcta</th>
                <th className="px-3 py-3">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {queue.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-7 py-12 text-center text-muted">
                    No hay áreas por revisar.
                  </td>
                </tr>
              )}
              {queue.items.map((item) => {
                const draft = drafts[item.id] ?? draftOf(item)
                const canSecond = draft.main !== '' && draft.main !== 'any_field'
                return (
                  <tr key={item.id} className="border-b border-line align-top hover:bg-paper/60">
                    <td className="px-7 py-3">
                      <div className="flex min-h-10 items-stretch gap-3">
                        <span aria-hidden="true" className="w-2 shrink-0 rounded-full bg-warning" />
                        <div className="min-w-0">
                          {item.officialUrl ? (
                            <a
                              href={item.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="focus-ring font-bold text-ink hover:text-brand-deep hover:underline"
                            >
                              {item.title}
                            </a>
                          ) : (
                            <span className="font-bold text-ink">{item.title}</span>
                          )}
                          <p className="font-mono text-xs text-faint">{item.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-ink">{sourceLabel(item.source)}</td>
                    <td className="px-3 py-3">
                      {item.fields.length ? <FieldBadges fields={item.fields} /> : <span className="text-faint">Sin área</span>}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {item.confidence !== null && (
                          <span aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-paper">
                            <span
                              className="block h-full rounded-full bg-warning"
                              style={{ width: `${Math.round(item.confidence * 100)}%` }}
                            />
                          </span>
                        )}
                        <span className="font-mono text-warning-text">{confidenceLabel(item.confidence)}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="grid gap-2">
                        <select
                          aria-label={`Área de ${item.title}`}
                          value={draft.main}
                          onChange={(event) => update(item.id, { main: event.target.value as OpportunityField | '' })}
                          className={selectClass}
                        >
                          <option value="">Elegir área…</option>
                          {OPPORTUNITY_FIELDS.map((field) => (
                            <option key={field} value={field}>
                              {FIELD_LABEL[field]}
                            </option>
                          ))}
                        </select>
                        {canSecond &&
                          (draft.showSecond ? (
                            <select
                              aria-label={`Segunda área de ${item.title}`}
                              value={draft.second}
                              onChange={(event) =>
                                update(item.id, { second: event.target.value as OpportunityField | '' })
                              }
                              className={selectClass}
                            >
                              <option value="">Sin segunda área</option>
                              {OPPORTUNITY_FIELDS.filter((field) => field !== 'any_field' && field !== draft.main).map(
                                (field) => (
                                  <option key={field} value={field}>
                                    {FIELD_LABEL[field]}
                                  </option>
                                ),
                              )}
                            </select>
                          ) : (
                            <button
                              type="button"
                              onClick={() => update(item.id, { showSecond: true })}
                              className="focus-ring justify-self-start text-xs font-semibold text-brand-deep hover:underline"
                            >
                              + 2.ª área
                            </button>
                          ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        disabled={!draft.main || savingId === item.id}
                        onClick={() => void save(item)}
                        className="focus-ring min-h-9 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        {savingId === item.id ? 'Guardando…' : 'Guardar'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {queue.total > PAGE_SIZE && (
            <AdminPagination page={page} pageSize={PAGE_SIZE} total={queue.total} onPageChange={setPage} />
          )}
        </div>
      )}
    </AdminShell>
  )
}
