import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { PostulantePerfilView } from '@/entities/postulacion'
import { formatEstadoPostulacion, postulacionApi } from '@/entities/postulacion'
import { CambiarEstadoSelector } from '@/features/cambiar-estado-postulacion'
import { RevisarPostulanteModal } from '@/features/revisar-postulante'
import { Badge, Button, PageSpinner } from '@/shared/ui'

export function GestorPostulantesPage() {
  const { id } = useParams<{ id: string }>()
  const convocatoriaId = id || 'conv-1'

  const [postulantes, setPostulantes] = useState<PostulantePerfilView[]>([])
  const [loading, setLoading] = useState(true)
  const [errorText, setErrorText] = useState<string | null>(null)
  const [postulanteSeleccionado, setPostulanteSeleccionado] = useState<PostulantePerfilView | null>(null)

  async function cargarPostulantes() {
    setLoading(true)
    setErrorText(null)
    try {
      const data = await postulacionApi.getPostulantesDeConvocatoria(convocatoriaId)
      setPostulantes(data)
    } catch {
      setErrorText('No se pudieron cargar los postulantes de esta convocatoria.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarPostulantes()
  }, [convocatoriaId])

  if (loading) {
    return <PageSpinner />
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-deep">Gestión de Organización</p>
        <h1 className="font-display text-4xl font-extrabold text-ink">Postulantes de la convocatoria</h1>
      </div>

      {errorText && (
        <div className="mb-6 rounded-xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger-text">
          {errorText}
        </div>
      )}

      {postulantes.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-12 text-center shadow-soft">
          <h2 className="font-display text-2xl font-extrabold text-ink">
            Aún no hay postulantes en esta convocatoria
          </h2>
          <p className="mt-2 text-muted">
            Los voluntarios que postulen aparecerán aquí con su perfil y CV para tu revisión.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {postulantes.map((postulante) => {
            const { label, tone } = formatEstadoPostulacion(postulante.estado)

            return (
              <article
                key={postulante.id}
                className="rounded-2xl border border-line bg-surface p-6 shadow-soft"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-display text-2xl font-extrabold text-ink">
                        {postulante.firstName} {postulante.lastName}
                      </h2>
                      <Badge tone={tone}>{label}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">{postulante.email}</p>
                    <p className="mt-1 text-xs text-faint">
                      Ubicación: {[postulante.district, postulante.province, postulante.department].filter(Boolean).join(', ') || 'No especificada'} · Postuló el: {new Date(postulante.fechaPostulacion).toLocaleDateString('es-PE')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setPostulanteSeleccionado(postulante)}
                    >
                      Ver perfil y CV
                    </Button>

                    <CambiarEstadoSelector
                      postulacionId={postulante.postulacionId}
                      estadoActual={postulante.estado}
                      onEstadoCambiado={cargarPostulantes}
                    />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <RevisarPostulanteModal
        postulante={postulanteSeleccionado}
        open={!!postulanteSeleccionado}
        onClose={() => setPostulanteSeleccionado(null)}
      />
    </main>
  )
}
