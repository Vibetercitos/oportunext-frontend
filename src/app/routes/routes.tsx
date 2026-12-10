import type { RouteObject } from 'react-router'
import { Navigate } from 'react-router'
import {
  AdminConvocatoriasPage,
  AdminConvocatoriaDetailPage,
  AdminAreasPage,
  AdminDenunciasPage,
  AdminOrganizacionesPage,
  AdminUsuariosPage,
} from '@/pages/admin-panel'
import { BuscarConvocatoriasPage } from '@/pages/buscar-convocatorias'
import { ConvocatoriaDetallePage } from '@/pages/convocatoria-detalle'
import { GestorConvocatoriaNuevaPage } from '@/pages/gestor-convocatoria-nueva'
import { GestorConvocatoriasPage } from '@/pages/gestor-convocatorias'
import { GestorMetricasPage } from '@/pages/gestor-metricas'
import { GestorPostulantesPage, PostulantePerfilPage } from '@/pages/gestor-postulantes'
import { PrivacyPage, TermsPage } from '@/pages/legal'
import { LoginPage } from '@/pages/login'
import { MyApplicationsPage } from '@/pages/my-applications'
import { NotFoundPage } from '@/pages/not-found'
import { PerfilPage } from '@/pages/perfil'
import { MiOrganizacionPage, OrganizacionPage } from '@/pages/perfil-organizacion'
import { RegisterPage } from '@/pages/register'
import { ForgotPasswordPage, ResetPasswordPage } from '@/pages/reset-password'
import { SetPasswordPage } from '@/pages/set-password'
import { ROUTES } from '@/shared/config'
import { AuthenticatedLayout } from './AuthenticatedLayout'
import { AllowVisitor, PublicOnly, RequireSession, RoleHome } from './guards'

/** App routes. MVP screens are mock-first until each capability connects to the API. */
export const routes: RouteObject[] = [
  { path: '/', element: <RoleHome /> },
  { path: ROUTES.login, element: <PublicOnly><LoginPage /></PublicOnly> },
  { path: ROUTES.register, element: <PublicOnly><RegisterPage /></PublicOnly> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
  // Email links: they work with or without a session open.
  { path: ROUTES.setPassword, element: <SetPasswordPage /> },
  { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
  // Legal documents: public, with or without a session.
  { path: ROUTES.privacy, element: <PrivacyPage /> },
  { path: ROUTES.terms, element: <TermsPage /> },
  {
    element: <AuthenticatedLayout />,
    children: [
      {
        path: ROUTES.search,
        element: (
          <AllowVisitor roles={['volunteer']}>
            <BuscarConvocatoriasPage />
          </AllowVisitor>
        ),
      },
      {
        path: ROUTES.opportunityDetail,
        element: (
          <AllowVisitor roles={['volunteer']}>
            <ConvocatoriaDetallePage />
          </AllowVisitor>
        ),
      },
      {
        path: ROUTES.myApplications,
        element: (
          <RequireSession roles={['volunteer']}>
            <MyApplicationsPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.profile,
        element: (
          <RequireSession roles={['volunteer']}>
            <PerfilPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.myOpportunities,
        element: (
          <RequireSession roles={['manager']}>
            <GestorConvocatoriasPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.newOpportunity,
        element: (
          <RequireSession roles={['manager']}>
            <GestorConvocatoriaNuevaPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.editOpportunity,
        element: (
          <RequireSession roles={['manager']}>
            <GestorConvocatoriaNuevaPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.applicants,
        element: (
          <RequireSession roles={['manager']}>
            <GestorPostulantesPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.applicantProfile,
        element: (
          <RequireSession roles={['manager']}>
            <PostulantePerfilPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.myOrganization,
        element: (
          <RequireSession roles={['manager']}>
            <MiOrganizacionPage />
          </RequireSession>
        ),
      },
      { path: ROUTES.managerMetrics, element: <RequireSession roles={['manager']}><GestorMetricasPage /></RequireSession> },
      {
        path: ROUTES.organizationDetail,
        element: (
          <RequireSession roles={['volunteer', 'manager', 'admin']}>
            <OrganizacionPage />
          </RequireSession>
        ),
      },
      {
        path: '/admin',
        element: (
          <RequireSession roles={['admin']}>
            <Navigate to={ROUTES.adminOrganizations} replace />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.adminOrganizations,
        element: (
          <RequireSession roles={['admin']}>
            <AdminOrganizacionesPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.adminOpportunities,
        element: (
          <RequireSession roles={['admin']}>
            <AdminConvocatoriasPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.adminOpportunityDetail,
        element: (
          <RequireSession roles={['admin']}>
            <AdminConvocatoriaDetailPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.adminUsers,
        element: (
          <RequireSession roles={['admin']}>
            <AdminUsuariosPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.adminReports,
        element: (
          <RequireSession roles={['admin']}>
            <AdminDenunciasPage />
          </RequireSession>
        ),
      },
      {
        path: ROUTES.adminAreas,
        element: (
          <RequireSession roles={['admin']}>
            <AdminAreasPage />
          </RequireSession>
        ),
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]
