import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { endSession, getRefreshToken, useSession } from '@/entities/session'
import { apiRequest } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { adminApi } from '../api/admin-api'

const NAV = [
  { label: 'Organizaciones', to: '/admin/organizations', icon: '▥', key: 'organizations' },
  { label: 'Convocatorias', to: '/admin/opportunities', icon: '▤', key: 'opportunities' },
  { label: 'Usuarios', to: '/admin/users', icon: '♙', key: 'users' },
  { label: 'Denuncias', to: '/admin/reports', icon: '⚑', key: 'reports' },
] as const

type Counts = Partial<Record<(typeof NAV)[number]['key'], number>>

export function AdminShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useSession()
  const [counts, setCounts] = useState<Counts>({})

  useEffect(() => {
    let cancelled = false
    void Promise.allSettled([
      adminApi.listOrganizations(1, 1),
      adminApi.listOpportunities(undefined, 1, 1),
      adminApi.listUsers(undefined, 1, 1),
      adminApi.listPendingReports(),
    ]).then(([organizations, opportunities, users, reports]) => {
      if (cancelled) return
      setCounts({
        organizations: organizations.status === 'fulfilled' ? organizations.value.total : undefined,
        opportunities: opportunities.status === 'fulfilled' ? opportunities.value.total : undefined,
        users: users.status === 'fulfilled' ? users.value.total : undefined,
        reports: reports.status === 'fulfilled' ? reports.value.reduce((sum, group) => sum + group.count, 0) : undefined,
      })
    })
    return () => { cancelled = true }
  }, [location.pathname])

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="flex flex-col bg-admin-panel px-5 py-7 text-white lg:min-h-dvh">
        <Link to="/admin/organizations" className="mb-10 flex items-center gap-3 text-white">
          <span aria-hidden="true" className="relative inline-block h-9 w-7 rounded-t-full bg-brand"><span className="absolute left-2.5 top-2 size-2 rounded-full bg-cat-animales" /></span>
          <span className="font-display text-xl font-extrabold tracking-tight">OportuNext</span>
        </Link>
        <p className="px-3 text-xs font-bold uppercase tracking-wide text-white/35">Gestión</p>
        <nav className="mt-3 grid grid-cols-2 gap-1 text-sm sm:grid-cols-4 lg:grid-cols-1" aria-label="Administración">
          {NAV.map((item) => {
            const active = location.pathname.startsWith(item.to)
            return (
              <Link key={item.to} to={item.to} aria-current={active ? 'page' : undefined}
                className={`flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-3 font-semibold transition ${active ? 'bg-brand text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
                <span className="flex min-w-0 items-center gap-3"><span aria-hidden="true" className="w-5 shrink-0 text-xl leading-none">{item.icon}</span><span className="truncate">{item.label}</span></span>
                {counts[item.key] !== undefined && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${item.key === 'reports' && counts.reports ? 'bg-danger text-white' : 'bg-white/15 text-white/80'}`}>{counts[item.key]}</span>}
              </Link>
            )
          })}
        </nav>
        <div className="mt-6 hidden items-center gap-3 border-t border-white/10 pt-5 lg:mt-auto lg:flex">
          <span className="flex size-9 items-center justify-center rounded-full bg-cat-animales font-display text-sm font-extrabold text-ink">{(user?.email?.[0] ?? 'A').toUpperCase()}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.email ?? 'Administración'}</p><p className="text-xs text-white/40">Administración</p></div>
        </div>
        <button type="button" onClick={() => { const refreshToken = getRefreshToken(); endSession(); navigate(ROUTES.login, { replace: true }); if (refreshToken) void apiRequest('/auth/logout', { method: 'POST', body: { refreshToken }, auth: false }).catch(() => undefined) }} className="focus-ring mt-3 self-start rounded-lg px-3 py-2 text-xs font-semibold text-white/55 hover:bg-white/10 hover:text-white">Cerrar sesión</button>
      </aside>
      <main className={wide ? 'min-w-0' : 'min-w-0 p-5 lg:p-8'}>{children}</main>
    </div>
  )
}
