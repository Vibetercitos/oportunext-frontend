import { describe, expect, it } from 'vitest'
import { extractPublicationFields, publicationVenue } from './publication-fields'

describe('Extracción de campos de una publicación', () => {
  it('extrae solo los datos explícitos y normaliza las fechas al formato del formulario', () => {
    expect(extractPublicationFields([
      'Únete en Arequipa', 'Inicio: 7 de enero de 2027', 'Cierre: 15/01/2027', '15 cupos disponibles',
      'Horario: sábados de 9:00 a 12:00', 'Requisitos:', '• Ser mayor de edad', '- Disponibilidad los sábados',
    ].join('\n'))).toEqual({
      startDate: '2027-01-07', endDate: '2027-01-15', slots: '15', schedule: 'sábados de 9:00 a 12:00',
      requirements: '• Ser mayor de edad\n- Disponibilidad los sábados',
    })
  })

  it('no inventa valores a partir de texto sin etiquetas o de fechas incompletas', () => {
    expect(extractPublicationFields('Nos vemos a las 9\n05/11/2027\nInicio: 10 de noviembre\nCupos: por confirmar')).toEqual({})
  })

  it('omite datos ambiguos o que incumplen los límites del formulario', () => {
    expect(extractPublicationFields('2 cupos\nCupos: 3\nInicio: 28/02/2027\nInicio: 27/02/2027\nCierre: 29/02/2027')).toEqual({})
    expect(extractPublicationFields(`Cupos: 1001\nHorario: ${'x'.repeat(121)}\nRequisitos: ${'a'.repeat(2001)}`)).toEqual({})
    expect(extractPublicationFields('Inicio: 2027-04-09\nCierre: 2027-04-08\n0 cupos')).toEqual({})
  })

  it('admite un requisito en la misma línea y un año bisiesto real', () => {
    expect(extractPublicationFields('Requisitos: mayoría de edad\nCierre: 29/02/2028')).toEqual({
      requirements: 'mayoría de edad', endDate: '2028-02-29',
    })
  })

  it('reconoce encabezados de afiche sin dos puntos y conserva el año explícito', () => {
    expect(extractPublicationFields([
      'MUNICIPALIDAD DE PUENTE PIEDRA', 'Sábado 16 de enero de 2027', 'De 9 a. m. a 1 p. m.',
      '¡Solo 30 vacantes!', 'Requisitos: traer DNI', 'Inscripciones hasta el 12 de enero',
    ].join('\n'))).toEqual({
      startDate: '2027-01-16', slots: '30', schedule: 'De 9 a. m. a 1 p. m.', requirements: 'traer DNI',
    })
    expect(extractPublicationFields('Fecha del evento — domingo 17/01/2027\nHora 09:30\nCupos disponibles 20')).toEqual({
      startDate: '2027-01-17', schedule: '09:30', slots: '20',
    })
    expect(extractPublicationFields('Sábado 16 de enero\nDomingo 17 de enero')).toEqual({})
  })

  it('rescata el horario y los documentos cuando se perdió el encabezado de requisitos', () => {
    expect(extractPublicationFields('LUNES VIERNES\nDE Y DE\nAGO. AGO.\n8:00 a.m.\nTRAER DNI FÍSICO\n» 2 FOTOS TAMAÑO CARNET')).toEqual({
      schedule: '8:00 a.m.', requirements: 'TRAER DNI FÍSICO\n2 FOTOS TAMAÑO CARNET',
    })
  })

  it('separa la duración del voluntariado del plazo de entrega de documentos', () => {
    expect(extractPublicationFields([
      '» Ser mayor de edad.', '» Carreras: Ingeniería Industrial o de Sistemas.',
      'e Disponibilidad: 20 horas semanales (Entre L-V, 8:00 a.m. —5:00 p.m).',
      '* Del 03 de noviembre de 2025 al 30 de abril de 2026',
      '» Presentación de expediente hasta el 31 de octubre de 2025 al correo:',
      'Finaliza con la firma del Acta de Compromiso durante la inducción.',
    ].join('\n'))).toEqual({
      startDate: '2025-11-03', endDate: '2026-04-30', schedule: 'L-V, 8:00 a.m. —5:00 p.m',
      requirements: 'Ser mayor de edad.\nCarreras: Ingeniería Industrial o de Sistemas.\nDisponibilidad: 20 horas semanales (Entre L-V, 8:00 a.m. —5:00 p.m).',
    })
  })
})

describe('Selección del lugar de la actividad', () => {
  it('no usa el nombre del organizador como referencia de sede', () => {
    expect(publicationVenue('Municipalidad de Puente Piedra\nOrganiza: Municipalidad de Magdalena del Mar')).toEqual({ context: '' })
  })

  it('prioriza una sede explícita sobre el organizador y otras menciones', () => {
    expect(publicationVenue('Municipalidad de Magdalena del Mar\nJornada en Lima\nLugar: Parque Túpac Amaru')).toEqual({ place: 'Parque Túpac Amaru' })
    expect(publicationVenue('Organiza: Municipalidad de Puente Piedra\nVoluntariado en Arequipa')).toEqual({ context: 'Voluntariado en Arequipa' })
  })

  it('no elige entre dos sedes distintas', () => {
    expect(publicationVenue('Lugar: Parque Túpac Amaru\nSede: Casa de la Cultura').place).toBeUndefined()
  })
})
