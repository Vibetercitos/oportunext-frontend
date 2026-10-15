import { useEffect, useState } from 'react'
import { generatePath, Link, useParams } from 'react-router'
import { applicationApi, STATUS_LABELS, type ApplicantPage, type ApplicationStatus } from '@/entities/application'
import { opportunityApi } from '@/features/publicar-convocatoria'
import { StatusActions } from '@/features/change-application-status'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Badge, PageSpinner } from '@/shared/ui'

type Filter = 'all' | 'pending' | 'accepted'

export function GestorPostulantesPage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<{ key: string; title: string; data: ApplicantPage | null; error: string | null } | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [pageNumber, setPageNumber] = useState(1)
  const queryKey = `${id}:${pageNumber}`

  useEffect(() => {
    let cancelled = false
    Promise.all([opportunityApi.getOwn(id), applicationApi.applicants(id, pageNumber)]).then(
      ([opportunity, applicants]) => {
        if (cancelled) return
        setResult({ key: queryKey, title: opportunity.title, data: applicants, error: null })
      },
      (cause) => { if (!cancelled) setResult({ key: queryKey, title: 'Postulantes', data: null, error: describeError(cause) }) },
    )
    return () => { cancelled = true }
  }, [id, pageNumber, queryKey])

  const current = result?.key === queryKey ? result : null
  const data = current?.data ?? null
  const error = current?.error ?? null
  const title = current?.title ?? 'Postulantes'

  function updateStatus(applicationId: string, status: ApplicationStatus) {
    setResult((previous) => previous?.key === queryKey && previous.data ? ({
      ...previous,
      data: { ...previous.data, items: previous.data.items.map((item) => item.application.id === applicationId ? { ...item, application: { ...item.application, status } } : item) },
    }) : previous)
  }

  const items = data?.items.filter(({ application }) =>
    filter === 'all' || (filter === 'pending' ? ['submitted', 'in_review'].includes(application.status) : application.status === 'accepted'),
  ) ?? []

  return <main className="mx-auto max-w-5xl px-5 py-10">
    <Link to={ROUTES.myOpportunities} className="text-sm font-semibold text-muted hover:text-ink">← Mis convocatorias</Link>
    <h1 className="mt-2 font-display text-4xl font-extrabold">Postulantes · {title}</h1>
    {error && <div className="mt-5"><Alert tone="error">{error}</Alert></div>}
    {!data && !error && <PageSpinner label="Cargando postulantes…" />}
    {data && <>
      <p className="mt-2 text-muted">{data.total} postulantes</p>
      <div className="mt-6 flex gap-2">
        {([['all', 'Todos'], ['pending', 'Por revisar'], ['accepted', 'Aceptados']] as const).map(([value, label]) =>
          <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`focus-ring rounded-full px-4 py-2 text-sm font-semibold ${filter === value ? 'bg-ink text-white' : 'border border-line bg-surface'}`}>{label}</button>,
        )}
      </div>
      <div className="mt-6 grid gap-4">
        {items.map(({ application, profile }) => {
          const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Voluntario'
          return <article key={application.id} className="rounded-xl border border-line bg-surface p-6 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Link to={generatePath(ROUTES.applicantProfile, { id: application.id })} className="font-display text-xl font-extrabold hover:underline">{name}</Link>
                <p className="mt-1 text-sm text-muted">{[profile.district, profile.province].filter(Boolean).join(', ')} · {profile.availability ?? 'Disponibilidad sin indicar'}</p>
                <div className="mt-2 flex flex-wrap gap-2">{profile.skills.map((skill) => <span key={skill.label} className="rounded-full bg-neutral-soft px-3 py-1 text-xs">{skill.label}</span>)}</div>
              </div>
              <Badge tone={application.status === 'accepted' ? 'success' : application.status === 'rejected' ? 'danger' : 'info'}>{STATUS_LABELS[application.status]}</Badge>
            </div>
            <div className="mt-4 border-t border-line pt-4"><StatusActions applicationId={application.id} status={application.status} onChanged={(status) => updateStatus(application.id, status)} /></div>
          </article>
        })}
        {items.length === 0 && <p className="rounded-xl border border-line bg-surface p-6 text-muted">No hay postulantes en esta vista.</p>}
      </div>
      {data.total > data.pageSize && <div className="mt-5 flex justify-end gap-3"><button type="button" disabled={pageNumber === 1} onClick={() => setPageNumber((value) => value - 1)}>Anterior</button><button type="button" disabled={pageNumber * data.pageSize >= data.total} onClick={() => setPageNumber((value) => value + 1)}>Siguiente</button></div>}
    </>}
  </main>
}
