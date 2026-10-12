import { describe, expect, it } from 'vitest'
import { formatEstadoPostulacion } from './postulacion'

describe('entities/postulacion', () => {
  it('formats postulación status badges correctly', () => {
    expect(formatEstadoPostulacion('enviada')).toEqual({ label: 'Enviada', tone: 'info' })
    expect(formatEstadoPostulacion('en_revision')).toEqual({ label: 'En revisión', tone: 'warning' })
    expect(formatEstadoPostulacion('aceptada')).toEqual({ label: 'Aceptada', tone: 'success' })
    expect(formatEstadoPostulacion('rechazada')).toEqual({ label: 'Rechazada', tone: 'danger' })
    expect(formatEstadoPostulacion('retirada')).toEqual({ label: 'Retirada', tone: 'neutral' })
  })
})
