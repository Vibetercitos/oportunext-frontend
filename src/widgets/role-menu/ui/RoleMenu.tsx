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
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-6">
          <span className="font-semibold text-emerald-800">OportuNext</span>
          <nav aria-label="Menú principal">
            <ul className="flex flex-wrap gap-1">
              {MENU_BY_ROLE[user.role].map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      `rounded-md px-3 py-1.5 text-sm ${
                        isActive
                          ? 'bg-emerald-50 font-medium text-emerald-800'
                          : 'text-slate-700 hover:bg-slate-100'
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
          <p className="text-right text-xs text-slate-600">
            <span className="block font-medium text-slate-800">{user.email}</span>
            {ROLE_LABEL[user.role]}
            {user.organization && ` · ${user.organization.name}`}
          </p>
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
