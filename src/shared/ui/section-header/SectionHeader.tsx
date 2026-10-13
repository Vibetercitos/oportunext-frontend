/** Numbered section title of the long forms (Nueva convocatoria). */
export function SectionHeader({
  number,
  numberClass,
  title,
  hint,
}: {
  number: number
  numberClass: string
  title: string
  hint?: string
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${numberClass}`}>
        {number}
      </span>
      <h2 className="font-display text-xl font-extrabold">{title}</h2>
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </div>
  )
}
