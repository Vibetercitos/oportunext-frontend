import { Avatar, Button, Chip, StatTile, TextField } from '@/shared/ui'

export function PerfilPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
        <div className="h-44 bg-gradient-to-r from-cat-educacion-soft via-brand-soft to-cat-cultura-soft" />
        <div className="-mt-10 grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          <aside className="rounded-xl border border-line bg-surface p-5 shadow-pop">
            <Avatar name="Ana Torres" size="lg" />
            <h1 className="mt-4 font-display text-3xl font-extrabold">Mi perfil</h1>
            <p className="text-muted">Ana Torres · Cusco, Wanchaq</p>
            <div className="mt-5 grid gap-3">
              <StatTile value="92%" label="Completitud" tone="brand" />
              <StatTile value="3" label="Causas activas" />
            </div>
          </aside>
          <form className="grid gap-5 rounded-xl border border-line bg-surface p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField label="Nombre completo" defaultValue="Ana Torres" />
              <TextField label="Distrito" defaultValue="Wanchaq" />
              <TextField label="Disponibilidad" defaultValue="Sábados por la mañana" />
              <TextField label="Modalidad preferida" defaultValue="Presencial e híbrida" />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-muted">Habilidades</p>
              <div className="flex flex-wrap gap-2">
                {['Tutoría', 'Comunicación', 'Canva', 'Primeros auxilios'].map((item) => (
                  <Chip key={item} selected>
                    {item}
                  </Chip>
                ))}
              </div>
            </div>
            <Button fullWidth={false}>Guardar cambios</Button>
          </form>
        </div>
      </section>
    </main>
  )
}
