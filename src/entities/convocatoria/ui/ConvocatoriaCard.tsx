import { Link } from 'react-router'
import { Badge } from '@/shared/ui'
import type { CategoriaConvocatoria, Convocatoria } from '../model/convocatoria'
import { EstadoConvocatoriaBadge } from './EstadoConvocatoriaBadge'

export interface ConvocatoriaCardProps {
  convocatoria: Convocatoria
  variant?: 'featured' | 'compact' | 'row'
  href?: string
}

const CATEGORY_META: Record<CategoriaConvocatoria, { label: string; classes: string; dot: string }> = {
  educacion: {
    label: 'Educación',
    classes: 'bg-cat-educacion-soft text-cat-educacion-text',
    dot: 'bg-cat-educacion',
  },
  ambiente: {
    label: 'Ambiente',
    classes: 'bg-cat-ambiente-soft text-cat-ambiente-text',
    dot: 'bg-cat-ambiente',
  },
  salud: { label: 'Salud', classes: 'bg-cat-salud-soft text-cat-salud-text', dot: 'bg-cat-salud' },
  cultura: {
    label: 'Cultura',
    classes: 'bg-cat-cultura-soft text-cat-cultura-text',
    dot: 'bg-cat-cultura',
  },
  animales: {
    label: 'Animales',
    classes: 'bg-cat-animales-soft text-cat-animales-text',
    dot: 'bg-cat-animales',
  },
  alimentacion: {
    label: 'Alimentación',
    classes: 'bg-cat-alimentacion-soft text-cat-alimentacion-text',
    dot: 'bg-cat-alimentacion',
  },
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

  return (
    <article
      className={`group overflow-hidden rounded-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-card ${
        variant === 'featured' ? 'md:grid md:grid-cols-[0.95fr_1.05fr]' : ''
      }`}
    >
      <div className="min-h-48 bg-cat-educacion-soft p-5">
        <div className="rounded-arch flex h-full min-h-40 items-end bg-gradient-to-br from-brand-soft via-surface to-cat-animales-soft p-5">
          <Badge tone="info" dot={false}>
            {convocatoria.distanciaKm ? `${convocatoria.distanciaKm} km` : convocatoria.modalidad}
          </Badge>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryPill categoria={convocatoria.categoria} />
          <EstadoConvocatoriaBadge estado={convocatoria.estado} />
        </div>
        <div>
          <h3 className="font-display text-2xl font-extrabold leading-tight text-ink">
            {convocatoria.titulo}
          </h3>
          <p className="mt-2 text-sm text-muted">{convocatoria.organizacion}</p>
        </div>
        <p className="text-sm leading-6 text-muted">{convocatoria.descripcion}</p>
        <div className="grid gap-2 text-sm text-muted sm:grid-cols-2">
          <span>{convocatoria.ubicacion}</span>
          <span>{convocatoria.horario}</span>
        </div>
        <Link
          to={href}
          className="focus-ring inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-[15px] font-medium text-white transition hover:bg-brand-deep"
        >
          Ver detalle
        </Link>
      </div>
    </article>
  )
}
