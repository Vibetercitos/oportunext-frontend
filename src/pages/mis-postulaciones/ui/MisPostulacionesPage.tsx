import { useState } from 'react'
import { POSTULACIONES_MOCK } from '../model/postulaciones'
import { PostulacionCard } from './PostulacionCard'

type Filtro = 'todas' | 'en_curso' | 'resueltas'

export function MisPostulacionesPage() {
  const [filtro, setFiltro] = useState<Filtro>('todas')

  const enCurso = POSTULACIONES_MOCK.filter((p) => p.estado === 'enviada' || p.estado === 'en_revision')
  const resueltas = POSTULACIONES_MOCK.filter((p) => p.estado === 'aceptada' || p.estado === 'rechazada')
  const aceptadas = POSTULACIONES_MOCK.filter((p) => p.estado === 'aceptada').length

  const visibles =
    filtro === 'en_curso' ? enCurso : filtro === 'resueltas' ? resueltas : POSTULACIONES_MOCK

  const tabs: { value: Filtro; label: string; count: number }[] = [
    { value: 'todas', label: 'Todas', count: POSTULACIONES_MOCK.length },
    { value: 'en_curso', label: 'En curso', count: enCurso.length },
    { value: 'resueltas', label: 'Resueltas', count: resueltas.length },
  ]

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl font-extrabold tracking-tight">Mis postulaciones</h1>
          <p className="mt-2 text-muted">Te avisamos por correo en cada cambio de estado.</p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="font-display text-2xl font-extrabold text-success-text">{aceptadas}</p>
            <p className="text-xs text-muted">aceptada{aceptadas === 1 ? '' : 's'}</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold text-warning-text">{enCurso.length}</p>
            <p className="text-xs text-muted">en curso</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFiltro(tab.value)}
            className={`focus-ring min-h-10 rounded-full px-4 text-sm font-semibold transition ${
              filtro === tab.value ? 'bg-ink text-white' : 'border border-line bg-surface text-muted hover:bg-paper'
            }`}
          >
            {tab.label} · {tab.count}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5">
        {visibles.map((postulacion) => (
          <PostulacionCard key={postulacion.id} postulacion={postulacion} />
        ))}
      </div>
    </main>
  )
}
