import { api } from '@/shared/api'
import type {
  CrearPostulacionInput,
  EstadoPostulacion,
  Postulacion,
  PostulantePerfilView,
} from '../model/postulacion'

export const postulacionApi = {
  async postular(input: CrearPostulacionInput): Promise<Postulacion> {
    return api.post<Postulacion>('/postulaciones', input)
  },

  async getMisPostulaciones(): Promise<Postulacion[]> {
    return api.get<Postulacion[]>('/postulaciones/mis-postulaciones')
  },

  async retirarPostulacion(id: string): Promise<Postulacion> {
    return api.delete<Postulacion>(`/postulaciones/${id}/retirar`)
  },

  async getPostulantesDeConvocatoria(convocatoriaId: string): Promise<PostulantePerfilView[]> {
    return api.get<PostulantePerfilView[]>(`/convocatorias/${convocatoriaId}/postulantes`)
  },

  async cambiarEstadoPostulacion(
    postulacionId: string,
    nuevoEstado: EstadoPostulacion,
  ): Promise<Postulacion> {
    return api.patch<Postulacion>(`/postulaciones/${postulacionId}/estado`, {
      estado: nuevoEstado,
    })
  },
}
