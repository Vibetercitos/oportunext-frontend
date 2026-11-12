/** Admin view of a pilot organization (GET /admin/organizations). */
export interface AdminOrganization {
  id: string
  name: string
  isActive: boolean
  managers: { id: string; email: string }[]
  createdAt: string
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
  count: number
  reports: AdminReport[]
}

export const REPORT_REASON_LABEL: Record<ReportReason, string> = {
  misleading: 'Información falsa o engañosa',
  charges_money: 'Cobro de dinero al voluntario',
  inappropriate: 'Contenido inapropiado',
  expired: 'Convocatoria no vigente',
  other: 'Otro motivo',
}

export const ROLE_LABEL: Record<ListableRole, string> = {
  volunteer: 'Voluntario',
  manager: 'Gestor',
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function initials(text: string): string {
  return text
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}
