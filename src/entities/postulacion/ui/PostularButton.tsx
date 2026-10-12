import { useState } from 'react'
import { useNavigate } from 'react-router'
import { apiRequest } from '@/shared/api'
import { Alert, Button } from '@/shared/ui'
import { postulacionApi } from '../api/postulacion-api'

interface PostularButtonProps {
  convocatoriaId: string
  convocatoriaTitulo: string
  organizacionNombre: string
  yaPostulo?: boolean
  onPostulacionExitosa?: () => void
}

interface ProfileCheckResponse {
  isComplete: boolean
  missingFields: string[]
}

export function PostularButton({
  convocatoriaId,
  convocatoriaTitulo,
  organizacionNombre,
  yaPostulo = false,
  onPostulacionExitosa,
}: PostularButtonProps) {
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkingProfile, setCheckingProfile] = useState(false)
  const [perfilIncompleto, setPerfilIncompleto] = useState(false)
  const [missingFields, setMissingFields] = useState<string[]>([])
  const [errorText, setErrorText] = useState<string | null>(null)
  const [postulado, setPostulado] = useState(yaPostulo)

  async function handleIniciarPostulacion() {
    setErrorText(null)
    setCheckingProfile(true)
    try {
      const perfil = await apiRequest<ProfileCheckResponse>('/perfil')
      if (!perfil.isComplete) {
        setPerfilIncompleto(true)
        setMissingFields(perfil.missingFields || [])
        setModalOpen(true)
        return
      }
      setPerfilIncompleto(false)
      setModalOpen(true)
    } catch {
      setModalOpen(true)
    } finally {
      setCheckingProfile(false)
    }
  }

  async function handleConfirmarPostulacion() {
    setLoading(true)
    setErrorText(null)
    try {
      await postulacionApi.postular({
        convocatoriaId,
        convocatoriaTitulo,
        organizacionNombre,
      } as Parameters<typeof postulacionApi.postular>[0])
      setPostulado(true)
      setModalOpen(false)
      onPostulacionExitosa?.()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err && err.code === 'ALREADY_APPLIED') {
        setErrorText('Ya has postulado previamente a esta convocatoria.')
        setPostulado(true)
      } else {
        setErrorText('Ocurrió un error al enviar tu postulación. Intenta nuevamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (postulado) {
    return (
      <Button variant="secondary" disabled className="w-full sm:w-auto">
        Postulación enviada
      </Button>
    )
  }

  return (
    <>
      <Button
        onClick={handleIniciarPostulacion}
        loading={checkingProfile}
        className="w-full sm:w-auto"
      >
        Postular a esta convocatoria
      </Button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-pop">
            {perfilIncompleto ? (
              <div>
                <h3 className="font-display text-2xl font-extrabold text-ink">
                  Perfil incompleto
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Para postular necesitas completar primero tu perfil de voluntario.
                </p>
                {missingFields.length > 0 && (
                  <div className="my-4 rounded-xl border border-warning-soft bg-warning-soft/30 p-3 text-xs text-warning-text">
                    <p className="font-semibold">Campos pendientes:</p>
                    <ul className="mt-1 list-inside list-disc">
                      {missingFields.map((field) => (
                        <li key={field}>{field}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button variant="outline" onClick={() => setModalOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={() => navigate('/profile')}>
                    Ir a mi perfil
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="font-display text-2xl font-extrabold text-ink">
                  Confirmar postulación
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Estás a punto de postular a <strong>{convocatoriaTitulo}</strong> de{' '}
                  <strong>{organizacionNombre}</strong>. Se compartirá tu perfil estructurado y CV adjunto.
                </p>

                {errorText && (
                  <div className="mt-4">
                    <Alert tone="error">{errorText}</Alert>
                  </div>
                )}

                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleConfirmarPostulacion}
                    loading={loading}
                  >
                    Confirmar postulación
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
