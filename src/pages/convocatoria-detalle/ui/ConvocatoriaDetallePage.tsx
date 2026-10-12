import { Link, useParams } from 'react-router'
import { CONVOCATORIAS_MOCK, ConvocatoriaCard } from '@/entities/convocatoria'
import { PostularButton } from '@/entities/postulacion'
import { Badge, Button, StatTile } from '@/shared/ui'

export function ConvocatoriaDetallePage() {
  const { id } = useParams()
  const convocatoria =
    CONVOCATORIAS_MOCK.find((item) => item.id === id) ?? CONVOCATORIAS_MOCK[0]

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <Link to="/opportunities" className="text-sm font-semibold hover:underline">
        Volver a búsqueda
      </Link>
      <section className="mt-5 overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-arch min-h-[360px] bg-gradient-to-br from-brand-soft via-cat-educacion-soft to-cat-animales-soft p-8">
            <Badge tone="success">Convocatoria vigente</Badge>
          </div>
          <div className="space-y-5">
            <p className="text-sm font-bold uppercase tracking-wide text-brand-deep">
              {convocatoria.organizacion}
            </p>
            <h1 className="font-display text-5xl font-extrabold leading-none">
              {convocatoria.titulo}
            </h1>
            <p className="text-lg leading-8 text-muted">{convocatoria.descripcion}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatTile value={String(convocatoria.cupos)} label="Cupos" tone="brand" />
              <StatTile value={convocatoria.modalidad} label="Modalidad" />
              <StatTile value={convocatoria.distanciaKm ? `${convocatoria.distanciaKm} km` : 'Remoto'} label="Distancia" tone="warning" />
            </div>
            <div className="flex flex-wrap gap-3">
              <PostularButton
                convocatoriaId={convocatoria.id}
                convocatoriaTitulo={convocatoria.titulo}
                organizacionNombre={convocatoria.organizacion}
              />
              <Button fullWidth={false} variant="danger">
                Denunciar
              </Button>
            </div>
          </div>
        </div>
      </section>
      <section className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-2xl font-extrabold">Qué harás</h2>
          <p className="mt-3 leading-7 text-muted">
            Este mock deja visible la jerarquía del detalle, las acciones principales y el
            espacio donde luego entrarán requisitos, preguntas específicas, ubicación real y
            estado de postulación desde la API.
          </p>
        </div>
        <ConvocatoriaCard convocatoria={convocatoria} />
      </section>
    </main>
  )
}
