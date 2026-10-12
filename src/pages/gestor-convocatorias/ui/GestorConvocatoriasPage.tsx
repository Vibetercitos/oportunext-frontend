import { CONVOCATORIAS_MOCK, ConvocatoriaCard } from '@/entities/convocatoria'
import { Button, StatTile } from '@/shared/ui'

export function GestorConvocatoriasPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-deep">Gestión de organización</p>
          <h1 className="font-display text-4xl font-extrabold">Mis convocatorias</h1>
        </div>
        <Button fullWidth={false}>Nueva convocatoria</Button>
      </div>
      <section className="mb-6 grid gap-4 md:grid-cols-4">
        <StatTile value="8" label="Publicadas" tone="brand" />
        <StatTile value="55" label="Postulantes" />
        <StatTile value="12" label="Aceptados" tone="warning" />
        <StatTile value="2" label="Denuncias" tone="dark" />
      </section>
      <section className="grid gap-4">
        {CONVOCATORIAS_MOCK.map((convocatoria) => (
          <ConvocatoriaCard key={convocatoria.id} convocatoria={convocatoria} variant="row" />
        ))}
      </section>
    </main>
  )
}
