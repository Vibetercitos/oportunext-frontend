/** Admin view of a pilot organization (GET /admin/organizations). */
export interface AdminOrganization {
  id: string
  name: string
  isActive: boolean
  managers: { id: string; email: string; displayName?: string | null; isActive?: boolean; pending?: boolean }[]
  createdAt: string
  department?: string | null
  district?: string | null
  opportunityCount?: number
}

/** Public profile data available to enrich an admin organization detail. */
export interface AdminOrganizationProfile {
  id: string
  department: string | null
  district: string | null
  publishedOpportunities: { id: string; title: string; area: string }[]
}

export interface AdminOrganizationOverview {
  id: string
  department: string | null
  district: string | null
  opportunityCount: number
  removedCount: number
  applicationCount: number
  opportunities: { id: string; title: string; status: string }[]
}

export interface AdminUserOverview {
  id: string
  displayName: string | null
  department: string | null
  district: string | null
  hasCv: boolean
  hasProfile?: boolean
  applicationCount: number
  acceptedCount: number
  reportCount: number
  lastApplication: { title: string; createdAt: string } | null
}

export type ListableRole = 'volunteer' | 'manager'

/** Admin view of a volunteer or manager account (GET /admin/users). */
export interface AdminUser {
  id: string
  email: string
  role: ListableRole
  isActive: boolean
  organization: { id: string; name: string } | null
  createdAt: string
  displayName?: string | null
  department?: string | null
  district?: string | null
}

export interface StatusChange {
  id: string
  isActive: boolean
}

/** One entry of GET /admin/users/:id/audit; metadata never carries secrets or CV content. */
export interface AuditEvent {
  id: string
  actorId: string | null
  actorRole: string | null
  action: string
  resourceType: string
  resourceId: string | null
  outcome: string
  occurredAt: string
}

export type ReportReason = 'misleading' | 'charges_money' | 'inappropriate' | 'expired' | 'other'

export interface AdminReport {
  id: string
  reason: ReportReason
  comment: string | null
  createdAt: string
}

export interface AdminReportGroup {
  opportunityId: string
  title: string | null
  status?: string | null
  organizationName?: string | null
  department?: string | null
  district?: string | null
  publishedAt?: string | null
  count: number
  reports: AdminReport[]
}

export const REPORT_REASON_LABEL: Record<ReportReason, string> = {
  misleading: 'Información falsa o engañosa',
  charges_money: 'Cobro de dinero al postulante',
  inappropriate: 'Contenido inapropiado',
  expired: 'Convocatoria no vigente',
  other: 'Otro motivo',
}

export const ROLE_LABEL: Record<ListableRole, string> = {
  volunteer: 'Postulante',
  manager: 'Gestor',
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function auditActionLabel(action: string): string {
  const labels: Record<string, string> = {
    'cv.read': 'Acceso al CV',
    'profile.access_granted': 'Acceso al perfil permitido',
    'profile.access_denied': 'Acceso al perfil denegado',
    'user.activate': 'Cuenta activada',
    'user.deactivate': 'Cuenta desactivada',
    'organization.activate': 'Organización activada',
    'organization.deactivate': 'Organización desactivada',
    'report.dismiss': 'Denuncia desestimada',
    'report.uphold': 'Denuncia confirmada',
    'opportunity.remove': 'Convocatoria dada de baja',
  }
  return labels[action] ?? action
}

export function initials(text: string): string {
  return text
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}
