/** Ejemplo para la vista de denuncias hasta que exista el módulo de moderación (F4). */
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
