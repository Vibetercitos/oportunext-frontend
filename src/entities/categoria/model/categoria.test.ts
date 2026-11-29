import { describe, expect, it } from 'vitest'
import { CATEGORY_META, CATEGORY_OPTIONS, CATEGORY_VALUES, categoryOf, toCategoryValue, toCategoryValues } from './categoria'

describe('Categorías de la API', () => {
  it('cada categoría de la API tiene su color y nombre del design system', () => {
    expect(CATEGORY_VALUES.map((value) => CATEGORY_META[categoryOf(value)].label)).toEqual([
      'Educación',
      'Ambiente',
      'Salud',
      'Cultura',
      'Animales',
      'Alimentación',
    ])
  })
})

describe('Catálogo único de causas', () => {
  it('ofrece las seis causas con su nombre para los formularios', () => {
    expect(CATEGORY_OPTIONS.map((option) => option.value)).toEqual([...CATEGORY_VALUES])
  })

  it('traduce los códigos anteriores en español y descarta lo desconocido', () => {
    expect(toCategoryValue('education')).toBe('education')
    expect(toCategoryValue('medio_ambiente')).toBe('environment')
    expect(toCategoryValue('Alimentación')).toBe('food')
    expect(toCategoryValue('deporte')).toBeNull()
    expect(toCategoryValues(['educacion', 'education', 'deporte', 'animales'])).toEqual(['education', 'animals'])
  })
})
