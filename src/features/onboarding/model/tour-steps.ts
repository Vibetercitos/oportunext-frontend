import { ROUTES } from '@/shared/config'
import type { OnboardingRole } from '../api/onboarding-api'

export type TourStep = {
  title: string
  description: string
  path: string
  target: string
  destination: string
}

export const TOUR_STEPS: Record<OnboardingRole, readonly TourStep[]> = {
  volunteer: [
    { title: 'Encuentra oportunidades', description: 'Busca por tema, carrera o país. Prueba una búsqueda para descubrir convocatorias que te interesen.', path: ROUTES.search, target: 'tour-search', destination: 'Ir a Descubrir' },
    { title: 'Ajusta los resultados', description: 'Usa las causas, las áreas y los filtros para acotar la lista. También puedes cambiar entre lista, mapa y calendario.', path: ROUTES.search, target: 'tour-filters', destination: 'Ir a Descubrir' },
    { title: 'Prepara tu perfil', description: 'Abre la edición para ver los datos que faltan. Tu perfil se marca completo solo cuando guardas los datos requeridos.', path: ROUTES.profile, target: 'tour-edit-profile', destination: 'Ir a Mi perfil' },
    { title: 'Sigue tus postulaciones', description: 'Aquí verás el estado de tus postulaciones. Puedes volver a Descubrir y postular cuando quieras.', path: ROUTES.myApplications, target: 'tour-applications', destination: 'Ir a Mis postulaciones' },
  ],
  manager: [
    { title: 'Conoce tu organización', description: 'Revisa cómo se presenta tu organización a los postulantes. Puedes editarla cuando lo necesites.', path: ROUTES.myOrganization, target: 'tour-organization', destination: 'Ir a Mi organización' },
    { title: 'Crea una convocatoria', description: 'Desde + Nueva abres el editor. La guía no publicará nada por ti.', path: ROUTES.myOpportunities, target: 'new-opportunity', destination: 'Ir a Mis convocatorias' },
    { title: 'Prepara el contenido', description: 'Escribe un título para empezar. Al terminar el recorrido podrás completar los demás campos y guardar el borrador sin publicarlo.', path: ROUTES.newOpportunity, target: 'tour-opportunity-title', destination: 'Ir al editor' },
    { title: 'Gestiona tus convocatorias', description: 'Aquí aparecen borradores y publicaciones. Cuando publiques, podrás abrir la lista de postulantes de cada convocatoria.', path: ROUTES.myOpportunities, target: 'tour-manager-list', destination: 'Ir a Mis convocatorias' },
  ],
}

export function stepMatchesPath(role: OnboardingRole, index: number, pathname: string): boolean {
  if (role === 'manager' && index === 2) return pathname === ROUTES.newOpportunity || /^\/manager\/opportunities\/[^/]+\/edit$/.test(pathname)
  return TOUR_STEPS[role][index]?.path === pathname
}
