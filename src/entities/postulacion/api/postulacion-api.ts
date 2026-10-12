import { apiRequest } from '@/shared/api'
import type {
  CrearPostulacionInput,
  EstadoPostulacion,
  Postulacion,
  PostulantePerfilView,
} from '../model/postulacion'

export const postulacionApi = {
  async postular(input: CrearPostulacionInput): Promise<Postulacion> {
    return apiRequest<Postulacion>('/postulaciones', {
      method: 'POST',
      body: input,
    })
  },

  async getMisPostulaciones(): Promise<Postulacion[]> {
    return apiRequest<Postulacion[]>('/postulaciones/mis-postulaciones')
  },

  async retirarPostulacion(id: string): Promise<Postulacion> {
    return apiRequest<Postulacion>(`/postulaciones/${id}/retirar`, {
      method: 'DELETE',
    })
  },

  async getPostulantesDeConvocatoria(convocatoriaId: string): Promise<PostulantePerfilView[]> {
    return apiRequest<PostulantePerfilView[]>(`/convocatorias/${convocatoriaId}/postulantes`)
  },

  async cambiarEstadoPostulacion(
    postulacionId: string,
    nuevoEstado: EstadoPostulacion,
  ): Promise<Postulacion> {
    return apiRequest<Postulacion>(`/postulaciones/${postulacionId}/estado`, {
      method: 'PATCH',
      body: { estado: nuevoEstado },
    })
  },
}
