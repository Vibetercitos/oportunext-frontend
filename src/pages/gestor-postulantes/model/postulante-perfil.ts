export const POSTULANTE_PERFIL = {
  nombre: 'Ana Torres',
  edad: 24,
  ubicacion: 'Santiago, Cusco',
  estado: 'en_revision' as const,
  sobre:
    'Estudiante de educación en la UNMSM. Me encanta leer en voz alta y crear juegos para que los niños pierdan el miedo a los libros. Busco voluntariados los fines de semana, cerca de casa.',
  disponibilidad: 'Sábados a.m.',
  modalidadPreferida: 'Presencial',
  distanciaKm: 3.2,
  causas: ['Educación', 'Medio ambiente'],
  habilidades: ['Enseñanza', 'Trabajo con niños', 'Lectura en voz alta', 'Comunicación'],
  postuloA: { titulo: 'Taller de lectura para niños', fecha: '3 de oct' },
  galeria: ['bg-cat-ambiente', 'bg-cat-animales', 'bg-cat-educacion'],
  historial: [
    {
      titulo: 'Jornada de alfabetización de verano',
      organizacion: 'Biblioteca Municipal',
      periodo: 'ene–mar 2025',
      nota: '8 sesiones · reseña de la organización: "muy comprometida".',
      colorClass: 'text-success',
    },
    {
      titulo: 'Guías en feria cultural',
      organizacion: 'Museo Inka',
      periodo: 'nov 2024',
      colorClass: 'text-cat-cultura',
    },
    {
      titulo: 'Reforestación urbana',
      organizacion: 'EcoCusco',
      periodo: 'set 2024',
      colorClass: 'text-cat-ambiente',
    },
  ],
}
