import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">Página no encontrada</h1>
      <p className="mt-2 text-sm text-slate-600">La dirección que abriste no existe.</p>
      <Link to="/" className="mt-6 inline-block text-sm font-medium text-emerald-700 hover:underline">
        Ir al inicio
      </Link>
    </main>
  )
}
