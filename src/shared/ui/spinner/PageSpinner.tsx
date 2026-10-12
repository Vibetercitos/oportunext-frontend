export interface PageSpinnerProps {
  label?: string
  /** false to show it inside a layout instead of filling the screen. */
  fullScreen?: boolean
}

export function PageSpinner({ label = 'Cargando…', fullScreen = true }: PageSpinnerProps) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-3 text-muted ${fullScreen ? 'min-h-dvh' : 'py-8'}`}
    >
      <span className="size-5 animate-spin rounded-full border-2 border-line border-t-brand" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
