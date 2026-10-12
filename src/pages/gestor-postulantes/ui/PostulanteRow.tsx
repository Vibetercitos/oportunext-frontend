import { useState } from 'react'
import { Link } from 'react-router'
import { Badge, type BadgeTone } from '@/shared/ui'
import type { EstadoPostulante, Postulante } from '../model/postulantes'

const BADGE_TONE: Record<EstadoPostulante, BadgeTone> = {
  enviada: 'info',
  en_revision: 'warning',
  aceptada: 'success',
  rechazada: 'danger',
}

const LABELS: Record<EstadoPostulante, string> = {
  enviada: 'Enviada',
  en_revision: 'En revisión',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function PostulanteRow({ postulante }: { postulante: Postulante }) {
  const [estado, setEstado] = useState(postulante.estado)
  const isResuelto = estado === 'aceptada' || estado === 'rechazada'

  return (
    <article className="rounded-xl border border-line bg-surface p-6 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold ${postulante.avatarClass}`}>
            {initials(postulante.nombre)}
          </span>
          <div>
            <Link to={`/manager/applicants/${postulante.id}`} className="font-display text-xl font-extrabold hover:underline">
              {postulante.nombre}
            </Link>
            <p className="mt-1 text-sm text-muted">
              {postulante.ubicacion} · {postulante.disponibilidad}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {postulante.skills.map((skill) => (
                <span key={skill} className="rounded-full bg-neutral-soft px-3 py-1 text-xs font-semibold text-muted">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep hover:underline">
          📄 Ver CV
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex items-center gap-2">
          <Badge tone={BADGE_TONE[estado]}>{LABELS[estado]}</Badge>
          {postulante.notificadoEl && <span className="text-sm text-muted">notificado el {postulante.notificadoEl}</span>}
        </div>
        {isResuelto ? (
          <button type="button" className="focus-ring text-sm font-semibold text-muted hover:text-ink">
            Cambiar estado
          </button>
        ) : (
          <div className="flex gap-2">
            {estado !== 'en_revision' && (
              <button
                type="button"
                onClick={() => setEstado('en_revision')}
                className="focus-ring rounded-md border-[1.5px] border-line px-4 py-2 text-sm font-semibold hover:bg-paper"
              >
                En revisión
              </button>
            )}
            <button
              type="button"
              onClick={() => setEstado('rechazada')}
              className="focus-ring rounded-md border-[1.5px] border-danger px-4 py-2 text-sm font-semibold text-danger-text hover:bg-danger-soft"
            >
              Rechazar
            </button>
            <button
              type="button"
              onClick={() => setEstado('aceptada')}
              className="focus-ring rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-deep"
            >
              Aceptar
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
