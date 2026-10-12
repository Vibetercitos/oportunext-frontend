import { describe, expect, it } from 'vitest'
import { CATEGORY_META, CATEGORY_VALUES, categoryOf } from './categoria'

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
