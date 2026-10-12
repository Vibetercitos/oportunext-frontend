import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useSession } from '@/entities/session'

const NAV = [
  { label: 'Organizaciones', to: '/admin/organizations', icon: '🏛' },
  { label: 'Convocatorias', to: '/admin/opportunities', icon: '🗂' },
  { label: 'Usuarios', to: '/admin/users', icon: '👤' },
  { label: 'Denuncias', to: '/admin/reports', icon: '🚩' },
] as const

const COUNTS: Record<string, number> = {
  '/admin/organizations': 24,
  '/admin/opportunities': 142,
  '/admin/users': 380,
  '/admin/reports': 4,
}

export function AdminShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { user } = useSession()

  return (
    <div className="grid min-h-[calc(100dvh-65px)] grid-cols-[260px_1fr] bg-paper">
      <aside className="flex flex-col bg-ink p-5 text-white">
        <p className="text-xs font-bold uppercase tracking-wide text-white/40">Gestión</p>
        <nav className="mt-3 grid gap-1 text-sm">
          {NAV.map((item) => {
            const active = location.pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center justify-between rounded-md px-3 py-2.5 font-semibold transition ${
                  active ? 'bg-brand text-white' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    item.label === 'Denuncias' && COUNTS[item.to] ? 'bg-danger text-white' : 'bg-white/10 text-white/70'
                  }`}
                >
                  {COUNTS[item.to]}
                </span>
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-4">
          <span className="flex size-9 items-center justify-center rounded-full bg-cat-animales font-display text-sm font-extrabold text-ink">
            {(user?.email?.[0] ?? 'A').toUpperCase()}
          </span>
          <div>
            <p className="text-sm font-semibold">{user?.email ?? 'Administradora'}</p>
            <p className="text-xs text-white/50">Administradora</p>
          </div>
        </div>
      </aside>
      <section className="p-8">{children}</section>
    </div>
  )
}
