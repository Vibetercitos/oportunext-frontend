export interface ConvocatoriaFila {
  id: string
  codigo: string
  titulo: string
  organizacion: string
  estado: 'publicada' | 'oculta' | 'dada_de_baja'
  denuncias: string
  cierra: string
  colorClass: string
}

export const CONVOCATORIAS_ADMIN: ConvocatoriaFila[] = [
  { id: 'c1', codigo: 'CONV-104', titulo: 'Taller de lectura para niños', organizacion: 'Casa de la Juventud', estado: 'publicada', denuncias: '—', cierra: '30 nov', colorClass: 'bg-cat-educacion' },
  { id: 'c2', codigo: 'CONV-098', titulo: 'Campaña de reciclaje', organizacion: 'EcoLima', estado: 'oculta', denuncias: '3 pend.', cierra: '15 nov', colorClass: 'bg-cat-ambiente' },
  { id: 'c3', codigo: 'CONV-091', titulo: 'Guías en museo de la ciudad', organizacion: 'Museo Inka', estado: 'publicada', denuncias: '1 pend.', cierra: '22 dic', colorClass: 'bg-cat-cultura' },
  { id: 'c4', codigo: 'CONV-087', titulo: 'Colecta de útiles escolares', organizacion: 'Casa de la Juventud', estado: 'dada_de_baja', denuncias: 'confirmada', cierra: '—', colorClass: 'bg-line' },
]

export interface Denuncia {
  id: string
  codigo: string
  titulo: string
  organizacion: string
  ubicacion: string
  estado: 'oculta' | 'publicada'
  pendientes: number
  publicadaEl: string
  motivos: { motivo: string; detalle?: string; veces: number }[]
}

export const DENUNCIAS_MOCK: Denuncia[] = [
  {
    id: 'd1',
    codigo: 'CONV-098',
    titulo: 'Campaña de reciclaje',
    organizacion: 'EcoLima',
    ubicacion: 'Lima',
    estado: 'oculta',
    pendientes: 3,
    publicadaEl: '28 sep',
    motivos: [
      { motivo: 'Cobro de dinero al voluntario', veces: 2 },
      { motivo: 'Información falsa o engañosa', detalle: '"Piden pagar una inscripción de S/50"', veces: 1 },
    ],
  },
  {
    id: 'd2',
    codigo: 'CONV-091',
    titulo: 'Guías en museo de la ciudad',
    organizacion: 'Museo Inka',
    ubicacion: 'Cusco',
    estado: 'publicada',
    pendientes: 1,
    publicadaEl: '2 oct',
    motivos: [{ motivo: 'Información falsa o engañosa', veces: 1 }],
  },
]

export interface OrganizacionAdmin {
  id: string
  nombre: string
  ubicacion: string
  convocatorias: number
  activa: boolean
  altaEl: string
  postulantesRecibidos: number
  dadasDeBaja: number
  gestores: { nombre: string; email: string; estado: 'Activa' | 'Pendiente' }[]
  convocatoriasList: { titulo: string; codigo: string; estado: string; tone: 'success' | 'danger' | 'neutral'; colorClass: string }[]
}

export const ORGANIZACIONES_MOCK: OrganizacionAdmin[] = [
  {
    id: 'o1',
    nombre: 'Casa de la Juventud',
    ubicacion: 'Cusco',
    convocatorias: 3,
    activa: true,
    altaEl: '12 de sep de 2026',
    postulantesRecibidos: 21,
    dadasDeBaja: 1,
    gestores: [
      { nombre: 'Marta Rojas', email: 'm.rojas@cjuv.pe', estado: 'Activa' },
      { nombre: 'Jorge Quispe', email: 'j.quispe@cjuv.pe · set-password pendiente', estado: 'Pendiente' },
    ],
    convocatoriasList: [
      { titulo: 'Taller de lectura para niños', codigo: 'CONV-104', estado: 'Publicada', tone: 'success', colorClass: 'bg-cat-educacion' },
      { titulo: 'Colecta de útiles escolares', codigo: 'CONV-087', estado: 'Baja', tone: 'danger', colorClass: 'bg-line' },
      { titulo: 'Jornada de limpieza del río', codigo: 'borrador', estado: 'Borrador', tone: 'neutral', colorClass: 'bg-cat-ambiente' },
    ],
  },
  { id: 'o2', nombre: 'EcoCusco', ubicacion: 'Cusco', convocatorias: 1, activa: true, altaEl: '3 de ago de 2026', postulantesRecibidos: 6, dadasDeBaja: 0, gestores: [], convocatoriasList: [] },
  { id: 'o3', nombre: 'EcoLima', ubicacion: 'Lima', convocatorias: 1, activa: false, altaEl: '20 de jul de 2026', postulantesRecibidos: 2, dadasDeBaja: 0, gestores: [], convocatoriasList: [] },
  { id: 'o4', nombre: 'Museo Inka', ubicacion: 'Cusco', convocatorias: 2, activa: true, altaEl: '5 de sep de 2026', postulantesRecibidos: 9, dadasDeBaja: 0, gestores: [], convocatoriasList: [] },
]

export interface UsuarioAdmin {
  id: string
  nombre: string
  email: string
  rol: 'Voluntaria' | 'Voluntario' | 'Gestora' | 'Gestor'
  ubicacion: string
  activa: boolean
  perfilCompleto?: boolean
  cv?: string
  seUnioEl?: string
  postulaciones?: number
  aceptadas?: number
  denunciasHechas?: number
  ultimaActividad?: string
  auditoria?: { evento: string; fecha: string; colorClass: string }[]
}

export const USUARIOS_MOCK: UsuarioAdmin[] = [
  {
    id: 'u1',
    nombre: 'Ana Torres',
    email: 'ana.torres@unmsm.edu.pe',
    rol: 'Voluntaria',
    ubicacion: 'Santiago, Cusco',
    activa: true,
    perfilCompleto: true,
    cv: 'ana-torres-cv.pdf',
    seUnioEl: '3 de oct de 2026',
    postulaciones: 4,
    aceptadas: 1,
    denunciasHechas: 0,
    ultimaActividad: 'postuló a "Mentoría virtual de matemáticas" el 9 de oct.',
    auditoria: [
      { evento: 'Cuenta creada por autoregistro', fecha: '03 oct 2026, 14:22', colorClass: 'bg-success' },
      { evento: 'Consentimiento de datos aceptado', fecha: '03 oct 2026, 14:22', colorClass: 'bg-info' },
    ],
  },
  { id: 'u2', nombre: 'Marta Rojas', email: 'm.rojas@cjuv.pe', rol: 'Gestora', ubicacion: 'Casa de la Juventud', activa: true },
  { id: 'u3', nombre: 'Luis Mendoza', email: 'luis.mendoza@correo.com', rol: 'Voluntario', ubicacion: 'Lima', activa: true },
  { id: 'u4', nombre: 'Rosa Díaz', email: 'rosa.diaz@correo.com', rol: 'Gestora', ubicacion: 'desactivada', activa: false },
]
