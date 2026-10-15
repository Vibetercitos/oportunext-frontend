import { useState } from 'react'
import { applicationApi, type ApplicationStatus } from '@/entities/application'
import { describeError } from '@/shared/api'
import { Alert, Button } from '@/shared/ui'

export function StatusActions({ applicationId, status, onChanged }: {
  applicationId: string
  status: ApplicationStatus
  onChanged: (status: ApplicationStatus) => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function change(next: 'in_review' | 'accepted' | 'rejected') {
    setPending(true)
    setError(null)
    setNotice(null)
    try {
      const result = await applicationApi.changeStatus(applicationId, next)
      onChanged(result.status)
      setNotice('Estado guardado. Se notificará al voluntario por correo.')
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setPending(false)
    }
  }

  return <div className="space-y-2">
    {error && <Alert tone="error">{error}</Alert>}
    {notice && <p role="status" className="text-sm text-success-text">{notice}</p>}
    <div className="flex flex-wrap gap-2">
      {status === 'submitted' && <Button fullWidth={false} disabled={pending} onClick={() => void change('in_review')}>Pasar a revisión</Button>}
      {status === 'in_review' && <>
        <Button fullWidth={false} disabled={pending} onClick={() => void change('accepted')}>Aceptar</Button>
        <Button variant="danger" fullWidth={false} disabled={pending} onClick={() => void change('rejected')}>Rechazar</Button>
      </>}
    </div>
  </div>
}
