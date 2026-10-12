export type Categoria = 'educacion' | 'ambiente' | 'salud' | 'cultura' | 'animales' | 'alimentacion'

export const CATEGORY_META: Record<Categoria, { label: string; classes: string; dot: string; gradient: string }> = {
  educacion: {
    label: 'Educación',
    classes: 'bg-cat-educacion-soft text-cat-educacion-text',
    dot: 'bg-cat-educacion',
    gradient: 'bg-gradient-to-br from-cat-educacion to-cat-educacion-text',
  },
  ambiente: {
    label: 'Ambiente',
    classes: 'bg-cat-ambiente-soft text-cat-ambiente-text',
    dot: 'bg-cat-ambiente',
    gradient: 'bg-gradient-to-br from-cat-ambiente to-cat-ambiente-text',
  },
  salud: {
    label: 'Salud',
    classes: 'bg-cat-salud-soft text-cat-salud-text',
    dot: 'bg-cat-salud',
    gradient: 'bg-gradient-to-br from-cat-salud to-cat-salud-text',
  },
  cultura: {
    label: 'Cultura',
    classes: 'bg-cat-cultura-soft text-cat-cultura-text',
    dot: 'bg-cat-cultura',
    gradient: 'bg-gradient-to-br from-cat-cultura to-cat-cultura-text',
  },
  animales: {
    label: 'Animales',
    classes: 'bg-cat-animales-soft text-cat-animales-text',
    dot: 'bg-cat-animales',
    gradient: 'bg-gradient-to-br from-cat-animales to-cat-animales-text',
  },
  alimentacion: {
    label: 'Alimentación',
    classes: 'bg-cat-alimentacion-soft text-cat-alimentacion-text',
    dot: 'bg-cat-alimentacion',
    gradient: 'bg-gradient-to-br from-cat-alimentacion to-cat-alimentacion-text',
  },
}
