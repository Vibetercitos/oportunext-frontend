import { Badge, type BadgeTone } from '@/shared/ui'
import type { EstadoConvocatoria } from '../model/convocatoria'

const META: Record<EstadoConvocatoria, { label: string; tone: BadgeTone }> = {
  publicada: { label: 'Publicada', tone: 'success' },
  borrador: { label: 'Borrador', tone: 'neutral' },
  oculta_por_denuncias: { label: 'Oculta por denuncias', tone: 'warning' },
  dada_de_baja: { label: 'Dada de baja', tone: 'danger' },
}

export function EstadoConvocatoriaBadge({ estado }: { estado: EstadoConvocatoria }) {
  const meta = META[estado]
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}
