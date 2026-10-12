import { Link, useParams } from 'react-router'
import { Badge, Button } from '@/shared/ui'
import { POSTULANTE_PERFIL } from '../model/postulante-perfil'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function PostulantePerfilPage() {
  useParams()
  const p = POSTULANTE_PERFIL

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link to="/manager/opportunities" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        ← Postulantes · {p.postuloA.titulo}
      </Link>

      <div className="relative mt-5">
        <div className="h-40 rounded-arch bg-gradient-to-r from-cat-cultura via-brand to-cat-alimentacion" />
        <div className="relative z-10 mx-5 -mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-6 shadow-pop">
          <div className="flex items-center gap-5">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-cat-animales-soft font-display text-3xl font-extrabold text-cat-animales-text shadow-pop">
              {initials(p.nombre)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-extrabold">{p.nombre}</h1>
                <Badge tone="warning">En revisión</Badge>
              </div>
              <p className="mt-1 text-muted">{p.edad} años · {p.ubicacion}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" fullWidth={false}>📄 Ver CV</Button>
            <Button variant="danger" fullWidth={false}>Rechazar</Button>
            <Button fullWidth={false}>Aceptar</Button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-5">
          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">Sobre {p.nombre.split(' ')[0]}</h2>
            <p className="mt-3 leading-7 text-muted">{p.sobre}</p>
          </section>

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">Datos para tu convocatoria</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted">Disponibilidad</p>
                <p className="font-display text-lg font-extrabold">{p.disponibilidad}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Modalidad preferida</p>
                <p className="font-display text-lg font-extrabold">{p.modalidadPreferida}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Distancia a tu sede</p>
                <p className="font-display text-lg font-extrabold text-brand-deep">{p.distanciaKm} km</p>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-5">
              <p className="mb-2 text-sm font-semibold text-ink">Causas que le mueven</p>
              <div className="flex flex-wrap gap-2">
                {p.causas.map((causa) => (
                  <span key={causa} className="inline-flex items-center gap-1.5 rounded-full bg-cat-educacion-soft px-3 py-1 text-xs font-semibold text-cat-educacion-text">
                    <span className="size-1.5 rounded-full bg-current" /> {causa}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-ink">Habilidades</p>
              <div className="flex flex-wrap gap-2">
                {p.habilidades.map((skill) => (
                  <span key={skill} className="rounded-full border border-line px-3 py-1 text-sm font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">Historial de voluntariados</h2>
            <p className="mt-1 text-sm text-muted">Lo que ya hizo en OportuNext — su trayectoria.</p>
            <ul className="mt-4 grid gap-4 border-l-2 border-line pl-5">
              {p.historial.map((item) => (
                <li key={item.titulo} className="relative">
                  <span className={`absolute -left-[26px] top-1 size-3 rounded-full border-2 border-surface ${item.colorClass} bg-current`} />
                  <p className="font-display text-base font-bold">{item.titulo}</p>
                  <p className="text-sm text-muted">
                    {item.organizacion} · {item.periodo} · <span className="font-semibold text-success-text">completado</span>
                  </p>
                  {item.nota && <p className="mt-1 text-sm text-muted">{item.nota}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="grid h-fit gap-5">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="font-display text-lg font-bold">Postuló a</p>
            <div className="mt-3 flex items-start gap-2">
              <span className="mt-1 h-full w-1 self-stretch rounded-full bg-cat-educacion" />
              <div>
                <p className="font-semibold">{p.postuloA.titulo}</p>
                <p className="text-sm text-muted">el {p.postuloA.fecha}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="font-display text-lg font-bold">Su galería</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {p.galeria.map((colorClass, index) => (
                <div
                  key={index}
                  className={`aspect-square rounded-xl ${colorClass} ${index === p.galeria.length - 1 ? 'col-span-2' : ''}`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-brand-soft p-5 text-sm leading-6 text-brand-deep">
            <span className="font-bold">Privacidad:</span> ves este perfil porque {p.nombre.split(' ')[0]} postuló a tu convocatoria. El acceso queda registrado.
          </div>
        </aside>
      </div>
    </main>
  )
}
