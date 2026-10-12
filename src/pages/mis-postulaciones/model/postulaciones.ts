export type EstadoPostulacion = 'enviada' | 'en_revision' | 'aceptada' | 'rechazada'

export interface Postulacion {
  id: string
  titulo: string
  organizacion: string
  fecha: string
  estado: EstadoPostulacion
  colorClass: string
  nota: string
}

export const POSTULACIONES_MOCK: Postulacion[] = [
  {
    id: 'pst-1',
    titulo: 'Taller de lectura para niños',
    organizacion: 'Casa de la Juventud',
    fecha: '3 de oct',
    estado: 'aceptada',
    colorClass: 'bg-cat-educacion',
    nota: '¡Te esperan el sábado!',
  },
  {
    id: 'pst-2',
    titulo: 'Jornada de reforestación',
    organizacion: 'EcoCusco',
    fecha: '7 de oct',
    estado: 'en_revision',
    colorClass: 'bg-cat-ambiente',
    nota: 'La organización está revisando tu perfil.',
  },
  {
    id: 'pst-3',
    titulo: 'Mentoría virtual de matemáticas',
    organizacion: 'Fundación Avanza',
    fecha: '9 de oct',
    estado: 'enviada',
    colorClass: 'bg-cat-alimentacion',
    nota: 'Recién enviada · aún sin abrir.',
  },
  {
    id: 'pst-4',
    titulo: 'Apoyo en comedor comunitario',
    organizacion: 'Parroquia San José',
    fecha: '',
    estado: 'rechazada',
    colorClass: 'bg-neutral-soft',
    nota: 'Esta vez no se dio, ¡hay más causas esperándote!',
  },
]

export const ESTADO_LABELS: Record<EstadoPostulacion, string> = {
  enviada: 'Enviada',
  en_revision: 'En revisión',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
}
