import { CONVOCATORIAS_MOCK } from '@/entities/convocatoria'
import { Badge, Button, StatTile, Toggle } from '@/shared/ui'

export function AdminPanelPage() {
  return (
    <main className="min-h-[calc(100dvh-65px)] bg-admin-panel text-white">
      <div className="mx-auto grid max-w-7xl gap-0 px-5 py-8 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-l-xl bg-admin-panel-2 p-5">
          <p className="font-display text-2xl font-extrabold">Admin</p>
          <nav className="mt-6 grid gap-2 text-sm">
            {['Convocatorias', 'Denuncias', 'Organizaciones', 'Usuarios'].map((item, index) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={`rounded-md px-3 py-2 ${index === 0 ? 'bg-white text-ink' : 'text-white/75 hover:bg-white/10'}`}
              >
                {item}
              </a>
            ))}
          </nav>
        </aside>
        <section className="rounded-r-xl bg-paper p-6 text-ink">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-brand-deep">Panel de administración</p>
              <h1 className="font-display text-4xl font-extrabold">Panel de administración</h1>
            </div>
            <Button fullWidth={false} variant="dark">
              Alta de organización
            </Button>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <StatTile value="34" label="Usuarios" />
            <StatTile value="7" label="Organizaciones" tone="brand" />
            <StatTile value="18" label="Convocatorias" />
            <StatTile value="3" label="Denuncias" tone="warning" />
          </div>
          <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-ink text-white">
                <tr>
                  <th className="px-4 py-3">Convocatoria</th>
                  <th className="px-4 py-3">Organización</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Visible</th>
                  <th className="px-4 py-3">Acción</th>
                </tr>
              </thead>
              <tbody>
                {CONVOCATORIAS_MOCK.map((convocatoria) => (
                  <tr key={convocatoria.id} className="border-t border-line">
                    <td className="px-4 py-4 font-semibold">{convocatoria.titulo}</td>
                    <td className="px-4 py-4 text-muted">{convocatoria.organizacion}</td>
                    <td className="px-4 py-4">
                      <Badge tone="success">Publicada</Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Toggle checked label="Activa" onChange={() => undefined} />
                    </td>
                    <td className="px-4 py-4">
                      <Button fullWidth={false} variant="danger" size="sm">
                        Dar de baja
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}
