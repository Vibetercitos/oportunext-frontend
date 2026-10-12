/** Placeholder for the screens of later changes (search, profile, panel…). */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">Esta sección estará disponible pronto.</p>
    </main>
  )
}
