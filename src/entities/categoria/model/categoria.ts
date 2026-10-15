export type Categoria = 'educacion' | 'ambiente' | 'salud' | 'cultura' | 'animales' | 'alimentacion'

export const CATEGORY_META: Record<Categoria, { label: string; classes: string; dot: string; gradient: string }> = {
  educacion: {
    label: 'Educación',
    classes: 'bg-cat-educacion-soft text-cat-educacion-text',
    dot: 'bg-cat-educacion',
    gradient: 'bg-cat-educacion',
  },
  ambiente: {
    label: 'Ambiente',
    classes: 'bg-cat-ambiente-soft text-cat-ambiente-text',
    dot: 'bg-cat-ambiente',
    gradient: 'bg-cat-ambiente',
  },
  salud: {
    label: 'Salud',
    classes: 'bg-cat-salud-soft text-cat-salud-text',
    dot: 'bg-cat-salud',
    gradient: 'bg-cat-salud',
  },
  cultura: {
    label: 'Cultura',
    classes: 'bg-cat-cultura-soft text-cat-cultura-text',
    dot: 'bg-cat-cultura',
    gradient: 'bg-cat-cultura',
  },
  animales: {
    label: 'Animales',
    classes: 'bg-cat-animales-soft text-cat-animales-text',
    dot: 'bg-cat-animales',
    gradient: 'bg-cat-animales',
  },
  alimentacion: {
    label: 'Alimentación',
    classes: 'bg-cat-alimentacion-soft text-cat-alimentacion-text',
    dot: 'bg-cat-alimentacion',
    gradient: 'bg-cat-alimentacion',
  },
}

/** Category values of the API contract (backend `opportunities.category`). */
export const CATEGORY_VALUES = ['education', 'environment', 'health', 'culture', 'animals', 'food'] as const
export type CategoryValue = (typeof CATEGORY_VALUES)[number]

const CATEGORY_BY_VALUE: Record<CategoryValue, Categoria> = {
  education: 'educacion',
  environment: 'ambiente',
  health: 'salud',
  culture: 'cultura',
  animals: 'animales',
  food: 'alimentacion',
}

/** Design-system key (colors and label) of an API category. */
export function categoryOf(value: CategoryValue): Categoria {
  return CATEGORY_BY_VALUE[value]
}
