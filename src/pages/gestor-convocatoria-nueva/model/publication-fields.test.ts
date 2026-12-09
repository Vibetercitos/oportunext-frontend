import { describe, expect, it } from 'vitest'
import { extractPublicationFields } from './publication-fields'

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
})
