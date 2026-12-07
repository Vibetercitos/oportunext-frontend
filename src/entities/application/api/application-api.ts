import { apiRequest } from '@/shared/api'
import type { Applicant, ApplicantPage, Application, ApplicationPage, ApplicationStatus } from '../model/application'

export const applicationApi = {
  apply: (opportunityId: string, origin: { source: 'recommendation'; recommendationId: string } | { source: 'direct' } = { source: 'direct' }) =>
    apiRequest<Pick<Application, 'id' | 'opportunityId' | 'status' | 'createdAt'>>(`/opportunities/${encodeURIComponent(opportunityId)}/applications`, { method: 'POST', body: origin }),
  mine: (filter: 'all' | 'active' | 'resolved' = 'all', page = 1, pageSize = 20) =>
    apiRequest<ApplicationPage>(`/applications/mine?filter=${filter}&page=${page}&pageSize=${pageSize}`),
  mineForOpportunity: (opportunityId: string) =>
    apiRequest<{ application: Pick<Application, 'id' | 'status'> | null }>(`/opportunities/${encodeURIComponent(opportunityId)}/applications/mine`),
  withdraw: (applicationId: string) =>
    apiRequest<Pick<Application, 'id' | 'opportunityId' | 'status' | 'updatedAt'>>(`/applications/${encodeURIComponent(applicationId)}/withdraw`, { method: 'PATCH' }),
  applicants: (opportunityId: string, page = 1) =>
    apiRequest<ApplicantPage>(`/opportunities/${encodeURIComponent(opportunityId)}/applicants?page=${page}&pageSize=20`),
  applicant: (applicationId: string) =>
    apiRequest<Applicant>(`/applications/${encodeURIComponent(applicationId)}/applicant`),
  cvUrl: (applicationId: string) =>
    apiRequest<{ url: string; expiresAt: string }>(`/applications/${encodeURIComponent(applicationId)}/cv-url`),
  changeStatus: (applicationId: string, status: Extract<ApplicationStatus, 'in_review' | 'accepted' | 'rejected'>) =>
    apiRequest<Pick<Application, 'id' | 'opportunityId' | 'status' | 'updatedAt'>>(`/applications/${encodeURIComponent(applicationId)}/status`, { method: 'PATCH', body: { status } }),
}
