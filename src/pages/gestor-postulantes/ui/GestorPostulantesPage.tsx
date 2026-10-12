import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/shared/config'
import { POSTULANTES_MOCK } from '../model/postulantes'
import { PostulanteRow } from './PostulanteRow'

type Filtro = 'todos' | 'por_revisar' | 'aceptados'

export function GestorPostulantesPage() {
  const [filtro, setFiltro] = useState<Filtro>('todos')

  const porRevisar = POSTULANTES_MOCK.filter((p) => p.estado === 'enviada' || p.estado === 'en_revision')
  const aceptados = POSTULANTES_MOCK.filter((p) => p.estado === 'aceptada')
  const visibles = filtro === 'por_revisar' ? porRevisar : filtro === 'aceptados' ? aceptados : POSTULANTES_MOCK

  const tabs: { value: Filtro; label: string; count: number }[] = [
    { value: 'todos', label: 'Todos', count: POSTULANTES_MOCK.length },
    { value: 'por_revisar', label: 'Por revisar', count: porRevisar.length },
    { value: 'aceptados', label: 'Aceptados', count: aceptados.length },
  ]

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link to={ROUTES.myOpportunities} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        ← Mis convocatorias
      </Link>
      <h1 className="mt-2 flex items-center gap-3 font-display text-4xl font-extrabold tracking-tight">
        <span className="h-8 w-1.5 rounded-full bg-cat-educacion" />
        Taller de lectura para niños
      </h1>
      <p className="mt-2 text-muted">{POSTULANTES_MOCK.length} postulantes · al cambiar un estado, el voluntario recibe un correo.</p>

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
        {visibles.map((postulante) => (
          <PostulanteRow key={postulante.id} postulante={postulante} />
        ))}
      </div>
    </main>
  )
}
