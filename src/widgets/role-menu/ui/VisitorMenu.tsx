import { Link, NavLink, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config'
import { buttonClassName, Logo } from '@/shared/ui'

/**
 * Header for visitors without a session on the public screens (search and
 * detail). Sign-in and registration come back to the current page.
 */
export function VisitorMenu() {
  const location = useLocation()
  const from = `?from=${encodeURIComponent(location.pathname + location.search)}`

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-4 px-6 sm:px-10">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-ink">
          <Logo size="md" />
        </Link>
        <nav aria-label="Menú principal" className="ml-auto flex items-center gap-3">
          <NavLink to={ROUTES.search} end className="focus-ring hidden text-sm font-semibold text-muted hover:text-ink sm:inline">
            Explorar
          </NavLink>
          <Link to={`${ROUTES.login}${from}`} className={buttonClassName({ variant: 'ghost', size: 'sm', fullWidth: false })}>
            Iniciar sesión
          </Link>
          <Link to={`${ROUTES.register}${from}`} className={buttonClassName({ variant: 'primary', size: 'sm', fullWidth: false })}>
            Crear cuenta
          </Link>
        </nav>
      </div>
    </header>
  )
}
