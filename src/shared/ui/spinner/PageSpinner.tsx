export function PageSpinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center gap-3 text-slate-600">
      <span className="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-700" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
