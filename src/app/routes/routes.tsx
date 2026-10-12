import type { RouteObject } from 'react-router'
import { ComingSoonPage } from '@/pages/coming-soon'
import { LoginPage } from '@/pages/login'
import { NotFoundPage } from '@/pages/not-found'
import { RegisterPage } from '@/pages/register'
import { ForgotPasswordPage, ResetPasswordPage } from '@/pages/reset-password'
import { SetPasswordPage } from '@/pages/set-password'
import type { Role } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { AuthenticatedLayout } from './AuthenticatedLayout'
import { PublicOnly, RequireSession, RoleHome } from './guards'

function protectedPage(path: string, roles: Role[], title: string): RouteObject {
  return {
    path,
    element: (
      <RequireSession roles={roles}>
        <ComingSoonPage title={title} />
      </RequireSession>
    ),
  }
}

/**
 * Screens of later changes are placeholders for now, so the role menu never
 * leads to a missing page.
 */
export const routes: RouteObject[] = [
  { path: '/', element: <RoleHome /> },
  { path: ROUTES.login, element: <PublicOnly><LoginPage /></PublicOnly> },
  { path: ROUTES.register, element: <PublicOnly><RegisterPage /></PublicOnly> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
  // Email links: they work with or without a session open.
  { path: ROUTES.setPassword, element: <SetPasswordPage /> },
  { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
  {
    element: <AuthenticatedLayout />,
    children: [
      protectedPage(ROUTES.search, ['volunteer'], 'Buscar convocatorias'),
      protectedPage(ROUTES.myApplications, ['volunteer'], 'Mis postulaciones'),
      protectedPage(ROUTES.profile, ['volunteer'], 'Mi perfil'),
      protectedPage(ROUTES.myOpportunities, ['manager'], 'Mis convocatorias'),
      protectedPage(ROUTES.newOpportunity, ['manager'], 'Nueva convocatoria'),
      protectedPage(ROUTES.admin, ['admin'], 'Panel de administración'),
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]
