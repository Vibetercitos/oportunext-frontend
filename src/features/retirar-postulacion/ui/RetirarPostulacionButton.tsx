import { useState } from 'react'
import type { EstadoPostulacion } from '@/entities/postulacion'
import { postulacionApi } from '@/entities/postulacion'
import { Alert, Button } from '@/shared/ui'

interface RetirarPostulacionButtonProps {
  postulacionId: string
  estado: EstadoPostulacion
  onRetiradoExitoso?: () => void
}

export function RetirarPostulacionButton({
  postulacionId,
  estado,
  onRetiradoExitoso,
}: RetirarPostulacionButtonProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorText, setErrorText] = useState<string | null>(null)

  if (estado !== 'enviada' && estado !== 'en_revision') {
    return null
  }

  async function handleConfirmarRetiro() {
    setLoading(true)
    setErrorText(null)
    try {
      await postulacionApi.retirarPostulacion(postulacionId)
      setModalOpen(false)
      onRetiradoExitoso?.()
    } catch {
      setErrorText('No se pudo retirar la postulación. Intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setModalOpen(true)}
        className="text-danger border-danger/30 hover:bg-danger-soft"
      >
        Retirar postulación
      </Button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-pop">
            <h3 className="font-display text-2xl font-extrabold text-ink">
              ¿Retirar esta postulación?
            </h3>
            <p className="mt-2 text-sm text-muted">
              Esta acción informará a la organización que ya no deseas participar en el proceso de selección.
            </p>

            {errorText && (
              <div className="mt-4">
                <Alert tone="danger">{errorText}</Alert>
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
                variant="secondary"
                onClick={handleConfirmarRetiro}
                loading={loading}
                className="bg-danger text-white hover:bg-danger-text"
              >
                Sí, retirar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
