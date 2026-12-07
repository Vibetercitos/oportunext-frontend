import type { Role } from '@/shared/api'
import { ROUTES } from '@/shared/config'

export interface MenuItem {
  label: string
  to: string
}

/**
 * What each role can use. Hiding is a navigation aid: the backend applies
 * the authorization (ADR-007).
 */
export const MENU_BY_ROLE: Record<Role, MenuItem[]> = {
  volunteer: [
    { label: 'Buscar convocatorias', to: ROUTES.search },
    { label: 'Mis postulaciones', to: ROUTES.myApplications },
    { label: 'Mi perfil', to: ROUTES.profile },
  ],
  manager: [
    { label: 'Mis convocatorias', to: ROUTES.myOpportunities },
    { label: 'Nueva convocatoria', to: ROUTES.newOpportunity },
    { label: 'Mi organización', to: ROUTES.myOrganization },
    { label: 'Métricas', to: ROUTES.managerMetrics },
  ],
  admin: [{ label: 'Panel de administración', to: ROUTES.admin }],
}
