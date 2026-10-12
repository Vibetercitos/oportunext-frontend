import { http, HttpResponse } from 'msw'
import type { EstadoPostulacion, Postulacion, PostulantePerfilView } from '@/entities/postulacion'
import type { ApiErrorBody } from '@/shared/api'
import { API_URL } from '@/shared/config'

const url = (path: string) => `${API_URL}${path}`

function error(statusCode: number, code: string, extra: Partial<ApiErrorBody> = {}) {
  return HttpResponse.json({ statusCode, code, message: code, ...extra }, { status: statusCode })
}

export function createApplicationsBackend() {
  let counter = 0
  const next = (prefix: string) => `${prefix}-${++counter}`

  const postulaciones = new Map<string, Postulacion>()
  const postulantes = new Map<string, PostulantePerfilView[]>()
  const forced = new Map<string, () => Response>()

  async function bodyOf(request: Request): Promise<Record<string, unknown>> {
    const text = await request.text()
    return text ? (JSON.parse(text) as Record<string, unknown>) : {}
  }

  function intercept(method: string, path: string) {
    const response = forced.get(`${method} ${path}`)
    if (response) {
      forced.delete(`${method} ${path}`)
      return response()
    }
    return null
  }

  const handlers = [
    http.get(url('/postulaciones/mis-postulaciones'), () => {
      const forcedResponse = intercept('GET', '/postulaciones/mis-postulaciones')
      if (forcedResponse) return forcedResponse
      return HttpResponse.json([...postulaciones.values()])
    }),

    http.post(url('/postulaciones'), async ({ request }) => {
      const forcedResponse = intercept('POST', '/postulaciones')
      if (forcedResponse) return forcedResponse
      const body = await bodyOf(request)
      const convId = String(body.convocatoriaId)

      const existing = [...postulaciones.values()].find((p) => p.convocatoriaId === convId)
      if (existing) {
        return error(409, 'ALREADY_APPLIED')
      }

      const id = next('postulacion')
      const nueva: Postulacion = {
        id,
        convocatoriaId: convId,
        convocatoriaTitulo: (body.convocatoriaTitulo as string) || 'Taller de Lectura para Niños',
        organizacionNombre: (body.organizacionNombre as string) || 'Casa de la Juventud',
        modalidad: 'Presencial',
        estado: 'enviada',
        fechaPostulacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString(),
      }
      postulaciones.set(id, nueva)
      return HttpResponse.json(nueva, { status: 201 })
    }),

    http.delete(url('/postulaciones/:id/retirar'), ({ params }) => {
      const forcedResponse = intercept('DELETE', `/postulaciones/${params.id}/retirar`)
      if (forcedResponse) return forcedResponse
      const id = String(params.id)
      const p = postulaciones.get(id)
      if (!p) return error(404, 'NOT_FOUND')
      if (p.estado === 'aceptada' || p.estado === 'rechazada') {
        return error(400, 'CANNOT_WITHDRAW')
      }
      p.estado = 'retirada'
      p.fechaActualizacion = new Date().toISOString()
      postulaciones.set(id, p)
      return HttpResponse.json(p)
    }),

    http.get(url('/convocatorias/:id/postulantes'), ({ params }) => {
      const forcedResponse = intercept('GET', `/convocatorias/${params.id}/postulantes`)
      if (forcedResponse) return forcedResponse
      const convId = String(params.id)
      return HttpResponse.json(postulantes.get(convId) || [])
    }),

    http.patch(url('/postulaciones/:id/estado'), async ({ request, params }) => {
      const forcedResponse = intercept('PATCH', `/postulaciones/${params.id}/estado`)
      if (forcedResponse) return forcedResponse
      const id = String(params.id)
      const body = await bodyOf(request)
      const nuevoEstado = String(body.estado) as EstadoPostulacion

      // Update in mis-postulaciones if present
      const p = postulaciones.get(id)
      if (p) {
        p.estado = nuevoEstado
        p.fechaActualizacion = new Date().toISOString()
      }

      // Update in gestor postulantes view
      for (const [, list] of postulantes.entries()) {
        const item = list.find((item) => item.postulacionId === id)
        if (item) {
          item.estado = nuevoEstado
        }
      }

      return HttpResponse.json({ id, estado: nuevoEstado })
    }),
  ]

  return {
    handlers,

    addPostulacion(postulacion: Postulacion) {
      postulaciones.set(postulacion.id, postulacion)
    },

    setPostulantes(convocatoriaId: string, list: PostulantePerfilView[]) {
      postulantes.set(convocatoriaId, list)
    },

    failNext(method: string, path: string, response: () => Response) {
      forced.set(`${method} ${path}`, response)
    },
  }
}

export type ApplicationsBackend = ReturnType<typeof createApplicationsBackend>
