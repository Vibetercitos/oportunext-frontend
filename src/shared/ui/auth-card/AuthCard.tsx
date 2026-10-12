import type { ReactNode } from 'react'

export interface AuthCardProps {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

/** Layout of the access screens (login, registration, passwords). */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <p className="text-center text-lg font-semibold text-emerald-800">OportuNext</p>
        <section className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <header className="space-y-1">
            <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
            {description && <p className="text-sm text-slate-600">{description}</p>}
          </header>
          {children}
        </section>
        {footer && <div className="space-y-2 text-center text-sm text-slate-600">{footer}</div>}
      </div>
    </main>
  )
}
