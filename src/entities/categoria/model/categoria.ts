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

/**
 * Single catalog of causes (backend `shared/domain/cause.ts`): opportunity
 * categories, volunteer interests and organization causes, label included.
 */
export const CATEGORY_OPTIONS = CATEGORY_VALUES.map((value) => ({
  value,
  label: CATEGORY_META[categoryOf(value)].label,
}))

/** Spanish codes that profiles and organizations used before the single catalog. */
const LEGACY_VALUES: Record<string, CategoryValue> = {
  educacion: 'education',
  medio_ambiente: 'environment',
  ambiente: 'environment',
  salud: 'health',
  cultura: 'culture',
  animales: 'animals',
  alimentacion: 'food',
}

/** The category of a value, also from a legacy Spanish code; null if it is none. */
export function toCategoryValue(value: string | null | undefined): CategoryValue | null {
  if (!value) return null
  const key = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_')
  if ((CATEGORY_VALUES as readonly string[]).includes(key)) return key as CategoryValue
  return LEGACY_VALUES[key] ?? null
}

/** Categories of a list, translated, without unknown values or repeats. */
export function toCategoryValues(values: readonly string[]): CategoryValue[] {
  const result: CategoryValue[] = []
  for (const value of values) {
    const category = toCategoryValue(value)
    if (category && !result.includes(category)) result.push(category)
  }
  return result
}
