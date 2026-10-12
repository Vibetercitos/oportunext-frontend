import { CONVOCATORIAS_MOCK } from '@/entities/convocatoria'
import { Badge, Button } from '@/shared/ui'

const STEPS = ['Enviada', 'En revisión', 'Decisión']

export function MisPostulacionesPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-deep">Seguimiento</p>
        <h1 className="font-display text-4xl font-extrabold">Mis postulaciones</h1>
      </div>
      <div className="grid gap-4">
        {CONVOCATORIAS_MOCK.map((convocatoria, index) => (
          <article key={convocatoria.id} className="rounded-xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge tone={index === 0 ? 'success' : 'warning'}>
                  {index === 0 ? 'Aceptada' : 'En revisión'}
                </Badge>
                <h2 className="mt-3 font-display text-2xl font-extrabold">{convocatoria.titulo}</h2>
                <p className="text-muted">{convocatoria.organizacion}</p>
              </div>
              <Button fullWidth={false} variant="outline">
                Ver detalle
              </Button>
            </div>
            <div className="mt-6 grid gap-2 md:grid-cols-3">
              {STEPS.map((step, stepIndex) => (
                <div
                  key={step}
                  className={`rounded-md border p-3 text-sm font-semibold ${
                    stepIndex <= index + 1
                      ? 'border-brand-soft bg-brand-soft text-brand-deep'
                      : 'border-line bg-paper text-faint'
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
