import type { Opportunity, OpportunityStatus } from '@/entities/convocatoria'
import type { OpportunityField } from '@/entities/convocatoria'
import type { FieldReviewItem } from '../model/field-review'
import { apiRequest, type Page } from '@/shared/api'
import type { AdminOrganization, AdminOrganizationOverview, AdminReportGroup, AdminUser, AdminUserOverview, AuditEvent, ListableRole, StatusChange } from '../model/admin'

const query = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value))
  }
  return search.toString()
}

/** Contract of identidad, organizaciones, auditoría and moderación for the admin panel. */
export const adminApi = {
  /** Academic fields the classifier left empty or unsure, least confident first. */
  fieldReviewQueue: (page = 1, pageSize = 20) =>
    apiRequest<Page<FieldReviewItem>>(`/admin/opportunities/field-review?${query({ page, pageSize })}`),
  /** Sets the fields by hand: the classifier never changes them again. */
  setOpportunityFields: (id: string, fields: OpportunityField[]) =>
    apiRequest<void>(`/admin/opportunities/${id}/fields`, { method: 'PUT', body: { fields } }),
  listOrganizations: (page = 1, pageSize = 50) =>
    apiRequest<Page<AdminOrganization>>(`/admin/organizations?${query({ page, pageSize })}`),
  getOrganizationOverview: (id: string) => apiRequest<AdminOrganizationOverview>(`/admin/organizations/${id}/overview`),
  createOrganization: (input: { name: string; managerEmail: string; managerFirstName: string; managerLastName: string }) =>
    apiRequest<Omit<AdminOrganization, 'createdAt'>>('/admin/organizations', {
      method: 'POST',
      body: input,
    }),
  setOrganizationStatus: (id: string, isActive: boolean) =>
    apiRequest<StatusChange>(`/admin/organizations/${id}/status`, { method: 'PATCH', body: { isActive } }),

  listUsers: (role?: ListableRole, page = 1, pageSize = 50) =>
    apiRequest<Page<AdminUser>>(`/admin/users?${query({ role, page, pageSize })}`),
  getUserOverview: (id: string) => apiRequest<AdminUserOverview>(`/admin/users/${id}/overview`),
  setUserStatus: (id: string, isActive: boolean) =>
    apiRequest<StatusChange>(`/admin/users/${id}/status`, { method: 'PATCH', body: { isActive } }),
  listUserAudit: (id: string, page = 1, pageSize = 10) =>
    apiRequest<Page<AuditEvent>>(`/admin/users/${id}/audit?${query({ page, pageSize })}`),

  listOpportunities: (status?: OpportunityStatus, page = 1, pageSize = 20) =>
    apiRequest<Page<Opportunity>>(`/admin/opportunities?${query({ status, page, pageSize })}`),
  getOpportunity: (id: string) => apiRequest<Opportunity>(`/admin/opportunities/${id}`),
  removeOpportunity: (id: string, reason: string) =>
    apiRequest<void>(`/admin/opportunities/${id}/removal`, { method: 'PATCH', body: { reason } }),

  listPendingReports: () => apiRequest<AdminReportGroup[]>('/admin/reports'),
  resolveReport: (id: string, decision: 'dismiss' | 'uphold', reason: string) =>
    apiRequest<{ id: string; status: 'dismissed' | 'upheld' }>(`/admin/reports/${id}/resolve`, {
      method: 'PATCH', body: { decision, reason },
    }),
}
