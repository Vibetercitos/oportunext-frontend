export type CategoriaConvocatoria =
  | 'educacion'
  | 'ambiente'
  | 'salud'
  | 'cultura'
  | 'animales'
  | 'alimentacion'
export type Modalidad = 'Presencial' | 'Híbrida' | 'Virtual'
export type EstadoConvocatoria = 'publicada' | 'borrador' | 'oculta_por_denuncias' | 'dada_de_baja'

export interface Convocatoria {
  id: string
  titulo: string
  organizacion: string
  categoria: CategoriaConvocatoria
  modalidad: Modalidad
  horario: string
  ubicacion: string
  fecha: string
  cupos: number
  postulantes: number
  estado: EstadoConvocatoria
  descripcion: string
  distanciaKm?: number
  buscan?: string[]
  requisito?: string
}

export const CONVOCATORIAS_MOCK: Convocatoria[] = [
  {
    id: 'cnv-1024',
    titulo: 'Mentoría escolar para niñas y niños',
    organizacion: 'Ayni Educación',
    categoria: 'educacion',
    modalidad: 'Presencial',
    horario: 'Sábados 9:00 - 12:00',
    ubicacion: 'Cusco, Wanchaq',
    fecha: '26 oct - 14 dic',
    cupos: 24,
    postulantes: 16,
    estado: 'publicada',
    descripcion:
      'Acompañarás a niñas y niños de 6 a 10 años en sesiones de lectura los sábados por la mañana: leerás cuentos en voz alta, guiarás pequeñas dinámicas y ayudarás a que la lectura se vuelva un gusto, no una tarea. El equipo te acompaña en tu primera sesión.',
    distanciaKm: 3.2,
    buscan: ['Trabajo con niños', 'Lectura en voz alta', 'Paciencia', 'Comunicación'],
    requisito: 'Ser mayor de edad y tener disponibilidad los sábados por la mañana durante noviembre.',
  },
  {
    id: 'cnv-1025',
    titulo: 'Brigada de limpieza de ribera',
    organizacion: 'Río Vivo',
    categoria: 'ambiente',
    modalidad: 'Híbrida',
    horario: 'Domingos 8:00 - 11:00',
    ubicacion: 'Lima, Barranco',
    fecha: '2 nov',
    cupos: 40,
    postulantes: 28,
    estado: 'publicada',
    descripcion: 'Jornada de recuperación de espacios públicos con registro de residuos y sensibilización.',
    distanciaKm: 7.8,
  },
  {
    id: 'cnv-1026',
    titulo: 'Campaña de orientación nutricional',
    organizacion: 'Red Salud Comunitaria',
    categoria: 'salud',
    modalidad: 'Virtual',
    horario: 'Martes y jueves 19:00',
    ubicacion: 'Remoto',
    fecha: 'Octubre - noviembre',
    cupos: 18,
    postulantes: 11,
    estado: 'publicada',
    descripcion: 'Diseño de piezas educativas y atención remota para familias inscritas.',
  },
]
