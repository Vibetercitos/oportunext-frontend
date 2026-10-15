import { useEffect, useState } from 'react'
import { generatePath, Link, useParams } from 'react-router'
import { applicationApi, STATUS_LABELS, type Applicant, type ApplicationStatus } from '@/entities/application'
import { StatusActions } from '@/features/change-application-status'
import { ApplicantProfile } from '@/features/review-applicant'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { Alert, Badge, PageSpinner } from '@/shared/ui'

export function PostulantePerfilPage() {
  const { id = '' } = useParams()
  const [applicant, setApplicant] = useState<Applicant | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    applicationApi.applicant(id).then(
      (result) => { if (!cancelled) setApplicant(result) },
      (cause) => { if (!cancelled) setError(describeError(cause)) },
    )
    return () => { cancelled = true }
  }, [id])

  function updateStatus(status: ApplicationStatus) {
    setApplicant((current) => current && ({ ...current, application: { ...current.application, status } }))
  }

  return <main className="mx-auto max-w-6xl px-5 py-8">
    <Link to={applicant?.application.opportunityId ? generatePath(ROUTES.applicants, { id: applicant.application.opportunityId }) : ROUTES.myOpportunities} className="text-sm font-semibold text-muted hover:text-ink">← Postulantes</Link>
    {error && <div className="mt-5"><Alert tone="error">{error}</Alert></div>}
    {!applicant && !error && <PageSpinner label="Cargando perfil…" />}
    {applicant && <>
      <div className="my-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5">
        <Badge tone={applicant.application.status === 'accepted' ? 'success' : applicant.application.status === 'rejected' ? 'danger' : 'info'}>{STATUS_LABELS[applicant.application.status]}</Badge>
        <StatusActions applicationId={applicant.application.id} status={applicant.application.status} onChanged={updateStatus} />
      </div>
      <ApplicantProfile applicationId={applicant.application.id} profile={applicant.profile} />
    </>}
  </main>
}
