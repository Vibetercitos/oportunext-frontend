import { type FormEvent, useEffect, useState } from 'react'
import { type Opportunity, type OpportunityStatus, OpportunityStatusBadge } from '@/entities/convocatoria'
import { describeError } from '@/shared/api'
import { Alert, PageSpinner } from '@/shared/ui'
import { adminApi } from '../api/admin-api'
import { formatDate } from '../model/admin'
import { AdminShell } from './AdminShell'

const PAGE_SIZE = 20

const FILTERS: { value: OpportunityStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'published', label: 'Publicadas' },
  { value: 'removed', label: 'Dadas de baja' },
  { value: 'closed', label: 'Cerradas' },
]

function RemovalForm({ opportunity, onDone, onCancel }: { opportunity: Opportunity; onDone: () => void; onCancel: () => void }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await adminApi.removeOpportunity(opportunity.id, reason.trim())
      onDone()
    } catch (caught) {
      setError(describeError(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-2 rounded-lg bg-danger-soft/50 p-3">
      <label className="grid gap-1 text-sm font-semibold">
        Motivo de la baja (lo verá el gestor)
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          maxLength={500}
          rows={2}
          className="focus-ring rounded-md border border-line bg-surface px-3 py-2 font-normal"
        />
      </label>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving || reason.trim().length === 0}
          className="focus-ring rounded-md bg-danger px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Dando de baja…' : 'Confirmar baja'}
        </button>
        <button type="button" onClick={onCancel} className="focus-ring rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-paper">
          Cancelar
        </button>
      </div>
    </form>
  )
}

export function AdminConvocatoriasPage() {
  const [filter, setFilter] = useState<OpportunityStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<{ items: Opportunity[]; total: number } | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    adminApi
      .listOpportunities(filter === 'all' ? undefined : filter, page, PAGE_SIZE)
      .then((data) => {
        if (!cancelled) setResult({ items: data.items, total: data.total })
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [filter, page, reloadKey])

  const pages = result ? Math.max(1, Math.ceil(result.total / PAGE_SIZE)) : 1
  const from = result && result.total > 0 ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = result ? Math.min(page * PAGE_SIZE, result.total) : 0

  return (
    <AdminShell>
      <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold">
        Convocatorias
        {result && <span className="rounded-md bg-neutral-soft px-2 py-1 text-sm font-semibold text-muted">{result.total} total</span>}
      </h1>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => {
              setFilter(item.value)
              setPage(1)
            }}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === item.value ? 'bg-ink text-white' : 'text-muted hover:bg-paper'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3">
        {error && <Alert tone="error">{error}</Alert>}
        {notice && <Alert tone="success">{notice}</Alert>}
      </div>

      {!result && !error && <PageSpinner label="Cargando convocatorias…" />}
      {result && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Convocatoria</th>
                <th className="px-4 py-3">Organización</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Cierra</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    No hay convocatorias con este estado.
                  </td>
                </tr>
              )}
              {result.items.map((opportunity) => (
                <tr key={opportunity.id} className="border-t border-line align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{opportunity.title}</p>
                    {opportunity.removal && (
                      <p className="mt-1 text-xs text-danger-text">
                        Baja {opportunity.removal.origin === 'admin' ? 'directa' : 'por denuncia'}: {opportunity.removal.reason}
                      </p>
                    )}
                    {removingId === opportunity.id && (
                      <div className="mt-3">
                        <RemovalForm
                          opportunity={opportunity}
                          onCancel={() => setRemovingId(null)}
                          onDone={() => {
                            setRemovingId(null)
                            setNotice(`"${opportunity.title}" fue dada de baja`)
                            setReloadKey((key) => key + 1)
                          }}
                        />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-muted">{opportunity.organization.name}</td>
                  <td className="px-4 py-4">
                    <OpportunityStatusBadge status={opportunity.status} />
                  </td>
                  <td className="px-4 py-4 text-muted">{opportunity.endDate ? formatDate(`${opportunity.endDate}T12:00:00`) : '—'}</td>
                  <td className="px-4 py-4 text-right">
                    {opportunity.status === 'published' && removingId !== opportunity.id && (
                      <button
                        type="button"
                        aria-label={`Dar de baja ${opportunity.title}`}
                        onClick={() => {
                          setNotice(null)
                          setRemovingId(opportunity.id)
                        }}
                        className="focus-ring rounded-md border border-danger px-3 py-1.5 text-sm font-semibold text-danger-text hover:bg-danger-soft"
                      >
                        Dar de baja
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result && result.total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted">
          <span>
            {from}–{to} de {result.total}
          </span>
          <div className="flex gap-1">
            <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="focus-ring size-8 rounded-md border border-line disabled:opacity-40">
              ‹
            </button>
            <span className="flex size-8 items-center justify-center rounded-md bg-ink font-semibold text-white">{page}</span>
            <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)} className="focus-ring size-8 rounded-md border border-line disabled:opacity-40">
              ›
            </button>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
