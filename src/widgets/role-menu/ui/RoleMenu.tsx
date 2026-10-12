import { NavLink } from 'react-router'
import { useSession } from '@/entities/session'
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
  if (!user) return null

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <div className="flex flex-wrap items-center gap-6">
          <span className="font-display text-xl font-extrabold text-brand-deep">OportuNext</span>
          <nav aria-label="Menú principal">
            <ul className="flex flex-wrap gap-1">
              {MENU_BY_ROLE[user.role].map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      `focus-ring rounded-full px-3 py-1.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-brand-soft text-brand-deep'
                          : 'text-muted hover:bg-paper hover:text-ink'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-right text-xs text-muted">
            <span className="block font-medium text-ink">{user.email}</span>
            {ROLE_LABEL[user.role]}
            {user.organization && ` · ${user.organization.name}`}
          </p>
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
