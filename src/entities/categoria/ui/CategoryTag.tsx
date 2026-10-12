import { CATEGORY_META, type Categoria } from '../model/categoria'

export interface CategoryTagProps {
  categoria: Categoria
}

export function CategoryTag({ categoria }: CategoryTagProps) {
  const meta = CATEGORY_META[categoria]

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${meta.classes}`}>
      <span className={`size-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}
