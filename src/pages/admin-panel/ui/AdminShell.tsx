import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { endSession, hasSession, useSession } from '@/entities/session'
import { apiRequest } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { BrandName } from '@/shared/ui'
import { adminApi } from '../api/admin-api'

const NAV = [
  { label: 'Organizaciones', to: '/admin/organizations', key: 'organizations' },
  { label: 'Convocatorias', to: '/admin/opportunities', key: 'opportunities' },
  { label: 'Usuarios', to: '/admin/users', key: 'users' },
  { label: 'Denuncias', to: '/admin/reports', key: 'reports' },
  { label: 'Áreas', to: '/admin/areas', key: 'areas' },
] as const

type Counts = Partial<Record<(typeof NAV)[number]['key'], number>>

function NavIcon({ kind }: { kind: (typeof NAV)[number]['key'] }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" {...common}>
    {kind === 'organizations' && <><path d="M4 20h16M6 20V7l8-3v16M14 9l4-1v12M9 9v2M9 14v2" /></>}
    {kind === 'opportunities' && <><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M4 8h16M8 12h8" /></>}
    {kind === 'users' && <><circle cx="12" cy="8" r="3" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>}
    {kind === 'reports' && <><path d="M5 21V4m0 1c3-3 5 2 8 0s5-1 6 0v12c-3-2-5 1-8 0s-4-1-6 0" /></>}
    {kind === 'areas' && <><path d="M4 6l8-3 8 3-8 3-8-3zM4 12l8 3 8-3M4 18l8 3 8-3" /></>}
  </svg>
}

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
      adminApi.fieldReviewQueue(1, 1),
    ]).then(([organizations, opportunities, users, reports, areas]) => {
      if (cancelled) return
      setCounts({
        organizations: organizations.status === 'fulfilled' ? organizations.value.total : undefined,
        opportunities: opportunities.status === 'fulfilled' ? opportunities.value.total : undefined,
        users: users.status === 'fulfilled' ? users.value.total : undefined,
        reports: reports.status === 'fulfilled' ? reports.value.reduce((sum, group) => sum + group.count, 0) : undefined,
        areas: areas.status === 'fulfilled' ? areas.value.total : undefined,
      })
    })
    return () => { cancelled = true }
  }, [location.pathname])

  return (
    <div data-testid="admin-shell" className="admin-shell overflow-x-clip bg-paper">
      <aside data-testid="admin-sidebar" className="flex min-w-0 flex-col bg-admin-panel px-4 py-7 text-white lg:sticky lg:top-0 lg:h-dvh">
        <Link to="/admin/organizations" className="mb-10 flex items-center gap-3 text-white">
          <BrandName tone="light" />
        </Link>
        <p className="px-3 text-xs font-bold uppercase tracking-wide text-white/35">Gestión</p>
        <nav className="mt-3 grid grid-cols-2 gap-1 text-sm sm:grid-cols-4 lg:grid-cols-1" aria-label="Administración">
          {NAV.map((item) => {
            const active = location.pathname.startsWith(item.to)
            return (
              <Link key={item.to} to={item.to} aria-current={active ? 'page' : undefined}
                className={`flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-3 font-semibold transition ${active ? 'bg-brand text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
                <span className="flex min-w-0 items-center gap-3"><NavIcon kind={item.key} /><span className="truncate">{item.label}</span></span>
                {counts[item.key] !== undefined && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${(item.key === 'reports' && counts.reports) || (item.key === 'areas' && counts.areas) ? (item.key === 'areas' ? 'bg-warning text-ink' : 'bg-danger text-white') : 'bg-white/15 text-white/80'}`}>{counts[item.key]}</span>}
              </Link>
            )
          })}
        </nav>
        <div className="mt-6 hidden items-center gap-3 border-t border-white/10 pt-5 lg:mt-auto lg:flex">
          <span className="flex size-9 items-center justify-center rounded-full bg-cat-animales font-display text-sm font-extrabold text-ink">{(user?.email?.[0] ?? 'A').toUpperCase()}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.email ?? 'Administración'}</p><p className="text-xs text-white/40">Administración</p></div>
        </div>
        <button type="button" onClick={() => { const wasSignedIn = hasSession(); endSession(); navigate(ROUTES.login, { replace: true }); if (wasSignedIn) void apiRequest('/auth/logout', { method: 'POST', auth: false }).catch(() => undefined) }} className="focus-ring mt-3 self-start rounded-lg px-3 py-2 text-xs font-semibold text-white/55 hover:bg-white/10 hover:text-white">Cerrar sesión</button>
      </aside>
      <main className={wide ? 'min-w-0 overflow-hidden' : 'min-w-0 overflow-hidden p-5 lg:p-8'}>{children}</main>
    </div>
  )
}
