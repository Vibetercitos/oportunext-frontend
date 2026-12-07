import type { Role } from '@/shared/api'

export const ROUTES = {
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  /** Paths of the email links sent by the backend (#token=...). */
  setPassword: '/set-password',
  resetPassword: '/reset-password',
  // Legal (public)
  privacy: '/privacidad',
  terms: '/terminos',
  // Volunteer
  search: '/opportunities',
  opportunityDetail: '/opportunities/:id',
  myApplications: '/applications',
  profile: '/profile',
  // Manager
  myOpportunities: '/manager/opportunities',
  newOpportunity: '/manager/opportunities/new',
  editOpportunity: '/manager/opportunities/:id/edit',
  applicants: '/manager/opportunities/:id/applicants',
  applicantProfile: '/manager/applicants/:id',
  myOrganization: '/manager/organization',
  managerMetrics: '/manager/metrics',
  // Organizations (any authenticated role)
  organizationDetail: '/organizations/:id',
  // Admin
  admin: '/admin/organizations',
  adminOrganizations: '/admin/organizations',
  adminOpportunities: '/admin/opportunities',
  adminOpportunityDetail: '/admin/opportunities/:id',
  adminUsers: '/admin/users',
  adminReports: '/admin/reports',
  adminMetrics: '/admin/metrics',
} as const

/** Home of each role after login. */
export const HOME_BY_ROLE: Record<Role, string> = {
  volunteer: ROUTES.search,
  manager: ROUTES.myOpportunities,
  admin: ROUTES.admin,
}
