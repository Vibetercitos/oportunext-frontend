import { Link } from 'react-router'
import { CONVOCATORIAS_MOCK, ConvocatoriaCard } from '@/entities/convocatoria'
import { Button, StatTile } from '@/shared/ui'

export function GestorConvocatoriasPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-deep">Gestión de organización</p>
          <h1 className="font-display text-4xl font-extrabold text-ink">Mis convocatorias</h1>
        </div>
        <Link to="/manager/opportunities/new">
          <Button fullWidth={false}>Nueva convocatoria</Button>
        </Link>
      </div>
      <section className="mb-6 grid gap-4 md:grid-cols-4">
        <StatTile value="8" label="Publicadas" tone="brand" />
        <StatTile value="55" label="Postulantes" />
        <StatTile value="12" label="Aceptados" tone="warning" />
        <StatTile value="2" label="Denuncias" tone="dark" />
      </section>
      <section className="grid gap-4">
        {CONVOCATORIAS_MOCK.map((convocatoria) => (
          <div key={convocatoria.id} className="space-y-2">
            <ConvocatoriaCard convocatoria={convocatoria} variant="row" />
            <div className="flex justify-end">
              <Link
                to={`/manager/opportunities/${convocatoria.id}/applicants`}
                className="inline-flex items-center rounded-xl border border-brand/30 bg-brand-soft px-4 py-2 text-sm font-bold text-brand-deep hover:bg-brand/10"
              >
                Ver postulantes
              </Link>
            </div>
          </div>
        ))}
      </section>
    </main>
  )
}
