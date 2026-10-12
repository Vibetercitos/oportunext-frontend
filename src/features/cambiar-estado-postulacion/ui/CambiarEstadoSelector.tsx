import { useState } from 'react'
import type { EstadoPostulacion } from '@/entities/postulacion'
import { postulacionApi } from '@/entities/postulacion'
import { Button } from '@/shared/ui'

interface CambiarEstadoSelectorProps {
  postulacionId: string
  estadoActual: EstadoPostulacion
  onEstadoCambiado?: (nuevoEstado: EstadoPostulacion) => void
}

export function CambiarEstadoSelector({
  postulacionId,
  estadoActual,
  onEstadoCambiado,
}: CambiarEstadoSelectorProps) {
  const [loading, setLoading] = useState(false)

  if (estadoActual === 'retirada') {
    return <span className="text-xs italic text-faint">El voluntario retiró su postulación</span>
  }

  async function handleCambiarEstado(nuevoEstado: EstadoPostulacion) {
    setLoading(true)
    try {
      await postulacionApi.cambiarEstadoPostulacion(postulacionId, nuevoEstado)
      onEstadoCambiado?.(nuevoEstado)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {estadoActual === 'enviada' && (
        <Button
          size="sm"
          variant="outline"
          loading={loading}
          onClick={() => handleCambiarEstado('en_revision')}
        >
          Marcar en revisión
        </Button>
      )}

      {estadoActual !== 'aceptada' && (
        <Button
          size="sm"
          loading={loading}
          className="bg-success text-white hover:bg-success-text"
          onClick={() => handleCambiarEstado('aceptada')}
        >
          Aceptar
        </Button>
      )}

      {estadoActual !== 'rechazada' && (
        <Button
          size="sm"
          variant="outline"
          loading={loading}
          className="text-danger border-danger/30 hover:bg-danger-soft"
          onClick={() => handleCambiarEstado('rechazada')}
        >
          Rechazar
        </Button>
      )}
    </div>
  )
}
