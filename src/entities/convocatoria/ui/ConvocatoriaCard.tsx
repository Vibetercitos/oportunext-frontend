import { Link } from 'react-router'
import { Badge } from '@/shared/ui'
import type { CategoriaConvocatoria, Convocatoria } from '../model/convocatoria'
import { EstadoConvocatoriaBadge } from './EstadoConvocatoriaBadge'

export interface ConvocatoriaCardProps {
  convocatoria: Convocatoria
  variant?: 'featured' | 'compact' | 'row'
  href?: string
}

const CATEGORY_META: Record<
  CategoriaConvocatoria,
  { label: string; classes: string; dot: string; gradient: string }
> = {
  educacion: {
    label: 'Educación',
    classes: 'bg-cat-educacion-soft text-cat-educacion-text',
    dot: 'bg-cat-educacion',
    gradient: 'bg-gradient-to-br from-cat-educacion to-cat-educacion-text',
  },
  ambiente: {
    label: 'Ambiente',
    classes: 'bg-cat-ambiente-soft text-cat-ambiente-text',
    dot: 'bg-cat-ambiente',
    gradient: 'bg-gradient-to-br from-cat-ambiente to-cat-ambiente-text',
  },
  salud: {
    label: 'Salud',
    classes: 'bg-cat-salud-soft text-cat-salud-text',
    dot: 'bg-cat-salud',
    gradient: 'bg-gradient-to-br from-cat-salud to-cat-salud-text',
  },
  cultura: {
    label: 'Cultura',
    classes: 'bg-cat-cultura-soft text-cat-cultura-text',
    dot: 'bg-cat-cultura',
    gradient: 'bg-gradient-to-br from-cat-cultura to-cat-cultura-text',
  },
  animales: {
    label: 'Animales',
    classes: 'bg-cat-animales-soft text-cat-animales-text',
    dot: 'bg-cat-animales',
    gradient: 'bg-gradient-to-br from-cat-animales to-cat-animales-text',
  },
  alimentacion: {
    label: 'Alimentación',
    classes: 'bg-cat-alimentacion-soft text-cat-alimentacion-text',
    dot: 'bg-cat-alimentacion',
    gradient: 'bg-gradient-to-br from-cat-alimentacion to-cat-alimentacion-text',
  },
}

function SaveButton() {
  return (
    <button
      type="button"
      aria-label="Guardar convocatoria"
      onClick={(event) => event.preventDefault()}
      className="focus-ring absolute left-3 top-3 flex size-9 items-center justify-center rounded-full bg-surface/90 text-ink shadow-soft transition hover:-translate-y-0.5"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  )
}

function CategoryPill({ categoria }: { categoria: CategoriaConvocatoria }) {
  const meta = CATEGORY_META[categoria]
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
      <span className={`size-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

export function ConvocatoriaCard({
  convocatoria,
  variant = 'compact',
  href = `/opportunities/${convocatoria.id}`,
}: ConvocatoriaCardProps) {
  if (variant === 'row') {
    return (
      <Link
        to={href}
        className="group grid gap-4 rounded-lg border border-line bg-surface p-4 text-ink transition hover:-translate-y-1 hover:shadow-card md:grid-cols-[10px_1fr_auto]"
      >
        <span className="hidden rounded-full bg-brand md:block" />
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <CategoryPill categoria={convocatoria.categoria} />
            <EstadoConvocatoriaBadge estado={convocatoria.estado} />
          </div>
          <h3 className="font-display text-xl font-extrabold">{convocatoria.titulo}</h3>
          <p className="mt-1 text-sm text-muted">{convocatoria.organizacion} · {convocatoria.ubicacion}</p>
        </div>
        <div className="text-sm text-muted">
          <p>{convocatoria.modalidad}</p>
          <p>{convocatoria.horario}</p>
        </div>
      </Link>
    )
  }

  const meta = CATEGORY_META[convocatoria.categoria]

  return (
    <article
      className={`group overflow-hidden rounded-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-card ${
        variant === 'featured' ? 'md:grid md:grid-cols-[0.95fr_1.05fr]' : ''
      }`}
    >
      <div className={`relative min-h-48 ${meta.gradient}`}>
        <SaveButton />
      </div>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryPill categoria={convocatoria.categoria} />
          {variant === 'featured' && <Badge tone="neutral" dot={false}>Recomendada para ti</Badge>}
          <EstadoConvocatoriaBadge estado={convocatoria.estado} />
        </div>
        <div>
          <h3 className={`font-display font-extrabold leading-tight text-ink ${variant === 'featured' ? 'text-2xl' : 'text-lg'}`}>
            {convocatoria.titulo}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {convocatoria.organizacion}
            {variant === 'featured' ? ` · ${convocatoria.ubicacion} · ${convocatoria.horario}` : ''}
          </p>
        </div>
        {variant === 'featured' && <p className="text-sm leading-6 text-muted">{convocatoria.descripcion}</p>}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-success-text">
            {convocatoria.distanciaKm ? `a ${convocatoria.distanciaKm} km de ti` : 'Sin ubicación'}
          </span>
          <Link
            to={href}
            className={
              variant === 'featured'
                ? 'focus-ring inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-[15px] font-medium text-white transition hover:bg-brand-deep'
                : 'focus-ring text-sm font-semibold text-brand-deep hover:underline'
            }
          >
            {variant === 'featured' ? 'Ver y postular' : 'Ver'}
          </Link>
        </div>
      </div>
    </article>
  )
}
