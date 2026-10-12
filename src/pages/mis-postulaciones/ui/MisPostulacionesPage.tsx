import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { Postulacion } from '@/entities/postulacion'
import { RetirarPostulacionButton, formatEstadoPostulacion, postulacionApi } from '@/entities/postulacion'
import { Badge, Button, PageSpinner } from '@/shared/ui'

export function MisPostulacionesPage() {
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([])
  const [loading, setLoading] = useState(true)
  const [errorText, setErrorText] = useState<string | null>(null)

  async function cargarPostulaciones() {
    setLoading(true)
    setErrorText(null)
    try {
      const data = await postulacionApi.getMisPostulaciones()
      setPostulaciones(data)
    } catch {
      setErrorText('No se pudieron cargar tus postulaciones.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarPostulaciones()
  }, [])

  if (loading) {
    return <PageSpinner />
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-deep">Seguimiento</p>
        <h1 className="font-display text-4xl font-extrabold text-ink">Mis postulaciones</h1>
      </div>

      {errorText && (
        <div className="mb-6 rounded-xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger-text">
          {errorText}
        </div>
      )}

      {postulaciones.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-12 text-center shadow-soft">
          <h2 className="font-display text-2xl font-extrabold text-ink">
            Aún no te has postulado a ninguna convocatoria
          </h2>
          <p className="mt-2 text-muted">
            Explora las oportunidades disponibles y encuentra la causa ideal cerca de ti.
          </p>
          <div className="mt-6">
            <Link to="/opportunities">
              <Button>Buscar convocatorias</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {postulaciones.map((postulacion) => {
            const { label, tone } = formatEstadoPostulacion(postulacion.estado)

            return (
              <article
                key={postulacion.id}
                className="rounded-2xl border border-line bg-surface p-6 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Badge tone={tone}>{label}</Badge>
                    <h2 className="mt-3 font-display text-2xl font-extrabold text-ink">
                      {postulacion.convocatoriaTitulo}
                    </h2>
                    <p className="text-sm text-muted">{postulacion.organizacionNombre}</p>
                    <p className="mt-1 text-xs text-faint">
                      Postulado el:{' '}
                      {new Date(postulacion.fechaPostulacion).toLocaleDateString('es-PE')}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Link to={`/opportunities/${postulacion.convocatoriaId}`}>
                      <Button variant="outline">Ver convocatoria</Button>
                    </Link>
                    <RetirarPostulacionButton
                      postulacionId={postulacion.id}
                      estado={postulacion.estado}
                      onRetiradoExitoso={cargarPostulaciones}
                    />
                  </div>
                </div>

                <div className="mt-6 grid gap-2 md:grid-cols-3">
                  <div
                    className={`rounded-xl border p-3 text-sm font-semibold ${
                      postulacion.estado === 'enviada' ||
                      postulacion.estado === 'en_revision' ||
                      postulacion.estado === 'aceptada' ||
                      postulacion.estado === 'rechazada'
                        ? 'border-brand-soft bg-brand-soft text-brand-deep'
                        : 'border-line bg-paper text-faint'
                    }`}
                  >
                    1. Enviada
                  </div>

                  <div
                    className={`rounded-xl border p-3 text-sm font-semibold ${
                      postulacion.estado === 'en_revision' ||
                      postulacion.estado === 'aceptada' ||
                      postulacion.estado === 'rechazada'
                        ? 'border-brand-soft bg-brand-soft text-brand-deep'
                        : 'border-line bg-paper text-faint'
                    }`}
                  >
                    2. En revisión
                  </div>

                  <div
                    className={`rounded-xl border p-3 text-sm font-semibold ${
                      postulacion.estado === 'aceptada'
                        ? 'border-success-soft bg-success-soft text-success-text'
                        : postulacion.estado === 'rechazada'
                          ? 'border-danger-soft bg-danger-soft text-danger-text'
                          : 'border-line bg-paper text-faint'
                    }`}
                  >
                    3. Decisión: {label}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
