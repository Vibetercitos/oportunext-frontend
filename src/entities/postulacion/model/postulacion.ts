export type EstadoPostulacion = 'enviada' | 'en_revision' | 'aceptada' | 'rechazada' | 'retirada'

export interface Postulacion {
  id: string
  convocatoriaId: string
  convocatoriaTitulo: string
  organizacionNombre: string
  modalidad?: string
  estado: EstadoPostulacion
  fechaPostulacion: string
  fechaActualizacion?: string
  respuestas?: Record<string, string>
}

export interface CrearPostulacionInput {
  convocatoriaId: string
  respuestas?: Record<string, string>
}

export interface PostulantePerfilView {
  id: string
  voluntarioId: string
  postulacionId: string
  estado: EstadoPostulacion
  fechaPostulacion: string
  firstName: string
  lastName: string
  email: string
  documentType?: string
  documentNumber?: string
  birthDate?: string
  department?: string
  province?: string
  district?: string
  skills: { label: string; source: 'catalog' | 'free_text' }[]
  interests: string[]
  experience?: string
  bio?: string
  availability?: string
  cvUrl?: string
  hasCv: boolean
}

export function formatEstadoPostulacion(estado: EstadoPostulacion): { label: string; tone: 'info' | 'warning' | 'success' | 'danger' | 'neutral' } {
  switch (estado) {
    case 'enviada':
      return { label: 'Enviada', tone: 'info' }
    case 'en_revision':
      return { label: 'En revisión', tone: 'warning' }
    case 'aceptada':
      return { label: 'Aceptada', tone: 'success' }
    case 'rechazada':
      return { label: 'Rechazada', tone: 'danger' }
    case 'retirada':
      return { label: 'Retirada', tone: 'neutral' }
    default:
      return { label: estado, tone: 'neutral' }
  }
}
