export type EstadoPostulante = 'enviada' | 'en_revision' | 'aceptada' | 'rechazada'

export interface Postulante {
  id: string
  nombre: string
  ubicacion: string
  disponibilidad: string
  skills: string[]
  estado: EstadoPostulante
  avatarClass: string
  notificadoEl?: string
}

export const POSTULANTES_MOCK: Postulante[] = [
  {
    id: 'p1',
    nombre: 'Luis Mendoza',
    ubicacion: 'San Juan de Lurigancho',
    disponibilidad: 'disponible fines de semana',
    skills: ['Enseñanza', 'Trabajo con niños'],
    estado: 'en_revision',
    avatarClass: 'bg-cat-alimentacion-soft text-cat-alimentacion-text',
  },
  {
    id: 'p2',
    nombre: 'Carla Peña',
    ubicacion: 'Cusco',
    disponibilidad: 'mañanas y fines de semana',
    skills: ['Comunicación', 'Educación'],
    estado: 'enviada',
    avatarClass: 'bg-cat-educacion-soft text-cat-educacion-text',
  },
  {
    id: 'p3',
    nombre: 'José Ramírez',
    ubicacion: 'Cusco',
    disponibilidad: 'fines de semana',
    skills: ['Trabajo con niños'],
    estado: 'aceptada',
    avatarClass: 'bg-cat-ambiente-soft text-cat-ambiente-text',
    notificadoEl: '5 de oct',
  },
]
