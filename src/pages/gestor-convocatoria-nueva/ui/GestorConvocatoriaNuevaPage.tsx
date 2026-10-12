import { useState } from 'react'
import { Link } from 'react-router'
import { CATEGORY_META, type Categoria } from '@/entities/categoria'
import { Button, SegmentedControl, TextField } from '@/shared/ui'
import { SectionHeader } from './SectionHeader'

const CATEGORIES: Categoria[] = ['educacion', 'ambiente', 'salud', 'cultura', 'animales', 'alimentacion']
const SKILLS = ['Trabajo con niños', 'Lectura en voz alta', 'Paciencia', 'Comunicación', 'Enseñanza']

type Modalidad = 'Presencial' | 'Virtual' | 'Híbrida'

export function GestorConvocatoriaNuevaPage() {
  const [titulo, setTitulo] = useState('Taller de lectura para niños')
  const [categoria, setCategoria] = useState<Categoria>('educacion')
  const [skills, setSkills] = useState<string[]>(['Trabajo con niños'])
  const [modalidad, setModalidad] = useState<Modalidad>('Presencial')
  const [cupos, setCupos] = useState('8')
  const meta = CATEGORY_META[categoria]

  function toggleSkill(skill: string) {
    setSkills((current) => (current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill]))
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link to="/manager/opportunities" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        ← Volver
      </Link>
      <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">Crea tu convocatoria</h1>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_380px]">
        <form className="grid gap-5">
          <section className="rounded-xl border border-line bg-surface p-7">
            <SectionHeader number={1} numberClass="bg-cat-alimentacion" title="Imágenes" hint="la imagen principal es lo primero que ve el voluntario" />
            <div className="grid grid-cols-[1.6fr_1fr] gap-3">
              <div className={`relative flex min-h-40 items-end p-3 ${meta.gradient} rounded-xl`}>
                <span className="absolute right-3 top-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">Cambiar</span>
                <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">Imagen principal</span>
              </div>
              <div className="grid grid-rows-2 gap-3">
                <div className="rounded-xl bg-gradient-to-br from-cat-ambiente to-cat-ambiente-text" />
                <div className="rounded-xl bg-gradient-to-br from-cat-animales to-cat-animales-text" />
              </div>
            </div>
            <button type="button" className="focus-ring mt-3 w-full rounded-xl border-[1.5px] border-dashed border-line py-3 text-sm font-semibold text-muted hover:bg-paper">
              + Añadir a la galería
            </button>
          </section>

          <section className="rounded-xl border border-line bg-surface p-7">
            <SectionHeader number={2} numberClass="bg-cat-educacion" title="Lo esencial" />
            <div className="grid gap-4">
              <TextField label="Título *" value={titulo} onChange={(event) => setTitulo(event.target.value)} />
              <label className="space-y-1 text-sm font-semibold text-ink">
                Descripción *
                <textarea
                  defaultValue="Acompaña a niños de 6 a 10 años en sesiones de lectura los sábados por la mañana."
                  rows={3}
                  className="focus-ring block w-full resize-none rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
                />
              </label>
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Categoría * — define el color de tu convocatoria</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-label={CATEGORY_META[cat].label}
                      onClick={() => setCategoria(cat)}
                      className={`size-10 rounded-xl ${CATEGORY_META[cat].gradient} ${
                        categoria === cat ? 'ring-[3px] ring-ink ring-offset-2' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-surface p-7">
            <SectionHeader number={3} numberClass="bg-cat-cultura" title="A quién buscas" hint="habilidades que esperas del voluntario" />
            <p className="mb-2 text-sm font-semibold text-ink">Habilidades deseadas</p>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`focus-ring inline-flex min-h-9 items-center rounded-full border px-4 text-sm font-semibold transition ${
                    skills.includes(skill) ? 'border-cat-educacion bg-cat-educacion-soft text-cat-educacion-text' : 'border-line text-muted hover:bg-paper'
                  }`}
                >
                  {skill}
                </button>
              ))}
              <button type="button" className="focus-ring inline-flex min-h-9 items-center rounded-full border-[1.5px] border-dashed border-line px-4 text-sm font-semibold text-muted hover:bg-paper">
                + Otra
              </button>
            </div>
            <label className="mt-5 block space-y-1 text-sm font-semibold text-ink">
              Requisitos *
              <textarea
                defaultValue="Mayor de edad y disponible los sábados por la mañana durante noviembre."
                rows={2}
                className="focus-ring block w-full resize-none rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
              />
            </label>
          </section>

          <section className="rounded-xl border border-line bg-surface p-7">
            <SectionHeader number={4} numberClass="bg-cat-ambiente" title="Detalles y modalidad" />
            <div className="grid gap-4 md:grid-cols-2">
              <TextField label="Horario *" defaultValue="Sábados, 9:00 a 12:00" />
              <TextField label="Cupos *" value={cupos} onChange={(event) => setCupos(event.target.value)} type="number" />
              <TextField label="Inicio *" defaultValue="02/11/2026" />
              <TextField label="Cierre *" defaultValue="30/11/2026" />
            </div>
            <p className="mb-2 mt-4 text-sm font-semibold text-ink">¿Cómo participan los voluntarios? *</p>
            <SegmentedControl
              label="Modalidad"
              options={[
                { label: 'Presencial', value: 'Presencial' },
                { label: 'Virtual', value: 'Virtual' },
                { label: 'Híbrida', value: 'Híbrida' },
              ]}
              value={modalidad}
              onChange={setModalidad}
            />
            <p className="mt-2 text-sm text-muted">
              Presencial o híbrida pedirán ubicación; virtual aparece solo si el voluntario marca "incluir virtuales".
            </p>
          </section>
        </form>

        <aside className="h-fit space-y-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
            👁 Así la verán los voluntarios
          </p>
          <article className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
            <div className={`relative flex min-h-40 items-end justify-between p-4 ${meta.gradient}`}>
              <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">{meta.label}</span>
              <span className="rounded-full bg-ink/80 px-3 py-1 text-xs font-bold text-white">+3 fotos</span>
            </div>
            <div className="p-5">
              <h3 className="font-display text-xl font-extrabold">{titulo}</h3>
              <p className="mt-1 text-sm text-muted">Casa de la Juventud · Cusco</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.slice(0, 1).map((skill) => (
                  <span key={skill} className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">
                    {skill}
                  </span>
                ))}
                {skills.length > 1 && (
                  <span className="rounded-full bg-neutral-soft px-3 py-1 text-xs font-semibold text-muted">+{skills.length - 1}</span>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-muted">{modalidad.toLowerCase()} · {cupos} cupos</span>
                <span className="font-semibold text-brand-deep">Ver</span>
              </div>
            </div>
          </article>

          <div className="rounded-xl bg-ink p-5 text-white">
            <p className="text-sm leading-6 text-white/80">
              Se publica al instante. Si algo no está bien, los voluntarios pueden denunciarla y el admin la revisa.
            </p>
            <Button className="mt-4">Publicar convocatoria</Button>
            <button type="button" className="focus-ring mt-3 w-full text-center text-sm font-semibold text-white/80 hover:text-white">
              Guardar borrador
            </button>
          </div>
        </aside>
      </div>
    </main>
  )
}
