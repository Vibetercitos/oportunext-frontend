import { CategoryTag } from '@/entities/categoria'
import { Button, Chip, TextField } from '@/shared/ui'

export function GestorConvocatoriaNuevaPage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1fr_420px]">
      <section className="rounded-xl border border-line bg-surface p-6 shadow-soft">
        <p className="text-sm font-semibold text-brand-deep">Gestor</p>
        <h1 className="font-display text-4xl font-extrabold">Nueva convocatoria</h1>
        <form className="mt-6 grid gap-5">
          <TextField label="Título" defaultValue="Mentoría escolar para niñas y niños" />
          <TextField label="Organización" defaultValue="Ayni Educación" />
          <TextField label="Dirección" defaultValue="Av. Cultura 1200, Cusco" />
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">Categoría</p>
            <div className="flex flex-wrap gap-2">
              <CategoryTag categoria="educacion" />
              <CategoryTag categoria="ambiente" />
              <CategoryTag categoria="salud" />
              <Chip>Cultura</Chip>
            </div>
          </div>
          <TextField label="Horario" defaultValue="Sábados 9:00 - 12:00" />
          <Button fullWidth={false}>Publicar convocatoria</Button>
        </form>
      </section>
      <aside className="h-fit rounded-xl border border-line bg-surface p-6 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-wide text-faint">Preview</p>
        <div className="rounded-arch mt-4 min-h-72 bg-gradient-to-br from-brand-soft via-cat-educacion-soft to-cat-animales-soft" />
        <h2 className="mt-5 font-display text-3xl font-extrabold">Mentoría escolar para niñas y niños</h2>
        <p className="mt-2 text-muted">Así se verá antes de conectarse al backend y mapas.</p>
      </aside>
    </main>
  )
}
