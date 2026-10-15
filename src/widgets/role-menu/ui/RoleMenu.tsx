import { type FormEvent, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useSession } from '@/entities/session'
import { ROUTES } from '@/shared/config'
import { MENU_BY_ROLE } from '../model/menu-items'
import { LogoutButton } from './LogoutButton'

const ROLE_LABEL = {
  volunteer: 'Voluntario',
  manager: 'Gestor',
  admin: 'Administrador',
} as const

/** Top navigation of the authenticated screens, according to the role. */
export function RoleMenu() {
  const { user } = useSession()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  if (!user) return null

  const initials = user.email.split('@')[0]?.split(/[._-]/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'ON'

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    navigate(`${ROUTES.search}${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`)
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-5 px-6 sm:px-10">
        <NavLink to={user.role === 'volunteer' ? ROUTES.search : MENU_BY_ROLE[user.role][0]!.to} className="flex shrink-0 items-center gap-2 text-ink">
          <span aria-hidden="true" className="relative flex h-7 w-6 items-end justify-center rounded-t-full bg-brand pb-1.5"><span className="absolute top-1.5 size-2 rounded-full bg-cat-animales" /></span>
          <span className="font-display text-lg font-extrabold tracking-tight">OportuNext</span>
        </NavLink>

        {user.role === 'volunteer' && (
          <form role="search" onSubmit={submitSearch} className="relative hidden w-64 lg:block">
            <label htmlFor="header-search" className="sr-only">Buscar en el encabezado</label>
            <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-faint">⌕</span>
            <input id="header-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Busca una causa, organización..." className="focus-ring h-9 w-full rounded-full bg-paper pl-9 pr-3 text-xs outline-none" />
          </form>
        )}

        <nav aria-label="Menú principal" className="ml-auto">
          <ul className="flex items-center gap-5">
            {MENU_BY_ROLE[user.role].map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end aria-label={item.label} className={({ isActive }) => `focus-ring inline-flex min-h-16 items-center border-b-[3px] px-0.5 text-sm transition ${isActive ? 'border-brand font-bold text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
                  {user.role === 'volunteer' && item.to === ROUTES.search ? 'Descubrir' : item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <details className="group relative ml-1 shrink-0">
          <summary aria-label="Menú de cuenta" className="focus-ring flex size-9 cursor-pointer list-none items-center justify-center rounded-full bg-brand text-xs font-bold text-white marker:content-none">{initials}</summary>
          <div className="absolute right-0 top-11 w-64 rounded-xl border border-line bg-surface p-4 shadow-pop">
            <p className="truncate text-sm font-bold">{user.email}</p>
            <p className="mb-3 text-xs text-muted">{ROLE_LABEL[user.role]}{user.organization && ` · ${user.organization.name}`}</p>
            <LogoutButton />
          </div>
        </details>
      </div>
    </header>
  )
}
