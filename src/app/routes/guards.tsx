import type { ReactNode } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router'
import { restoreSession, useSession } from '@/entities/session'
import { CompleteNameForm } from '@/features/complete-name'
import type { Role } from '@/shared/api'
import { LandingPage } from '@/pages/landing'
import { HOME_BY_ROLE, ROUTES } from '@/shared/config'
import { postLoginPath } from '@/shared/lib/navigation'
import { Alert, Button, PageSpinner } from '@/shared/ui'

/** Covers the start-up states: restoring the session or API unreachable. */
function SessionPending({ children }: { children: ReactNode }) {
  const { status } = useSession()

  if (status === 'restoring') return <PageSpinner label="Cargando tu sesión…" />
  if (status === 'unavailable') {
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-16">
        <Alert tone="error">
          No pudimos conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.
        </Alert>
        <Button onClick={() => void restoreSession()}>Reintentar</Button>
      </main>
    )
  }
  return children
}

/**
 * Protected route: without a session it goes to the login and comes back
 * afterwards; with another role it goes to that role's home. Navigation aid
 * only: the backend authorizes every request.
 */
export function RequireSession({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { status, user } = useSession()
  const location = useLocation()

  if (status === 'anonymous' || (status === 'authenticated' && !user)) {
    const from = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`${ROUTES.login}?from=${from}`} replace />
  }
  if (status === 'authenticated' && user && !roles.includes(user.role)) {
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  }
  // Only `true` asks: a backend that does not send it leaves everything as before.
  if (status === 'authenticated' && user?.needsName === true) return <CompleteNameForm />
  return <SessionPending>{children}</SessionPending>
}

/**
 * Open to visitors without a session (a link shared on LinkedIn shows the
 * opportunity before asking for an account). Signed-in users of another role
 * still go to their home, like in RequireSession.
 */
export function AllowVisitor({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { status, user } = useSession()

  if (status === 'authenticated' && user && !roles.includes(user.role)) {
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  }
  if (status === 'authenticated' && user?.needsName === true) return <CompleteNameForm />
  return <SessionPending>{children}</SessionPending>
}

/**
 * Login and registration: a person with a session goes where the login would
 * send them (the requested internal route or their home).
 */
export function PublicOnly({ children }: { children: ReactNode }) {
  const { status, user } = useSession()
  const [searchParams] = useSearchParams()

  if (status === 'authenticated' && user) {
    return <Navigate to={postLoginPath(searchParams.get('from'), user.role)} replace />
  }
  return <SessionPending>{children}</SessionPending>
}

/** "/" sends each role to its home and shows the landing page to a visitor. */
export function RoleHome() {
  const { status, user } = useSession()

  if (status === 'authenticated' && user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  if (status === 'anonymous') return <LandingPage />
  return <SessionPending>{null}</SessionPending>
}
