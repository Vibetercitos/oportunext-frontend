import { http, HttpResponse } from 'msw'
import { API_URL } from '@/shared/config'

/**
 * In-memory fake of the admin endpoints of oportunext-backend: organizaciones
 * (alta, listado, activar/desactivar), usuarios (listado, activar/desactivar,
 * auditoría) and moderación (baja directa). Only a published opportunity can
 * be removed, like the backend's OPPORTUNITY_NOT_EDITABLE rule.
 */

const url = (path: string) => `${API_URL}${path}`
const NOW = '2026-10-12T15:00:00.000Z'

interface FakeOrganization {
  id: string
  name: string
  isActive: boolean
  managers: { id: string; email: string; displayName?: string | null }[]
  createdAt: string
}

interface FakeUser {
  id: string
  email: string
  role: 'volunteer' | 'manager'
  isActive: boolean
  organization: { id: string; name: string } | null
  createdAt: string
  displayName?: string | null
  department?: string | null
  district?: string | null
}

interface FakeOpportunity {
  id: string
  title: string
  status: 'published' | 'removed'
  organization: { id: string; name: string }
  endDate: string
  removal: { reason: string; origin: 'admin' | 'report'; removedAt: string } | null
}

interface FakeReport {
  id: string
  opportunityId: string
  reason: 'misleading' | 'charges_money' | 'inappropriate' | 'expired' | 'other'
  comment: string | null
  status: 'pending' | 'dismissed' | 'upheld'
  createdAt: string
}

function page<T>(items: T[], request: Request) {
  const search = new URL(request.url).searchParams
  const pageNumber = Number(search.get('page') ?? 1)
  const pageSize = Number(search.get('pageSize') ?? 20)
  return {
    items: items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
    total: items.length,
    page: pageNumber,
    pageSize,
  }
}

async function bodyOf(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text()
  return text ? (JSON.parse(text) as Record<string, unknown>) : {}
}

const notEditable = () =>
  HttpResponse.json({ statusCode: 409, code: 'OPPORTUNITY_NOT_EDITABLE', message: 'not editable' }, { status: 409 })

export function createAdminBackend() {
  let counter = 0
  const next = (prefix: string) => `${prefix}-${++counter}`

  const organizations: FakeOrganization[] = [
    { id: 'org-1', name: 'Techo Perú', isActive: true, managers: [{ id: 'm-1', email: 'gestor@techo.org' }], createdAt: NOW },
  ]
  const users: FakeUser[] = [
    { id: 'u-1', email: 'ana@correo.com', displayName: 'Ana Torres', department: 'Lima', district: null, role: 'volunteer', isActive: true, organization: null, createdAt: NOW },
    { id: 'm-1', email: 'gestor@techo.org', role: 'manager', isActive: true, organization: { id: 'org-1', name: 'Techo Perú' }, createdAt: NOW },
  ]
  const opportunities: FakeOpportunity[] = [
    { id: 'opp-1', title: 'Taller de lectura', status: 'published', organization: { id: 'org-1', name: 'Techo Perú' }, endDate: '2026-11-30', removal: null },
  ]
  const audit = [
    { id: 'a-1', actorId: 'u-1', actorRole: 'volunteer', action: 'cv.read', resourceType: 'cv', resourceId: 'u-1', outcome: 'allowed', occurredAt: NOW },
  ]
  const reports: FakeReport[] = [
    { id: 'report-1', opportunityId: 'opp-1', reason: 'misleading', comment: 'El horario no coincide', status: 'pending', createdAt: NOW },
    { id: 'report-2', opportunityId: 'opp-1', reason: 'charges_money', comment: null, status: 'pending', createdAt: NOW },
  ]

  const pendingGroups = () => opportunities.map((opportunity) => {
    const pending = reports.filter((report) => report.opportunityId === opportunity.id && report.status === 'pending')
    return { opportunityId: opportunity.id, title: opportunity.title, status: opportunity.status,
      organizationName: opportunity.organization.name, department: 'Lima', district: null, publishedAt: NOW, count: pending.length,
      reports: pending.map(({ id, reason, comment, createdAt }) => ({ id, reason, comment, createdAt })) }
  }).filter((group) => group.count > 0)

  const handlers = [
    // Before /admin/opportunities/:id, which would match "field-review". Empty by default (menu counter).
    http.get(url('/admin/opportunities/field-review'), ({ request }) => HttpResponse.json(page([], request))),
    http.get(url('/admin/organizations/:id/overview'), ({ params }) => {
      const organization = organizations.find((item) => item.id === params.id)
      if (!organization) return HttpResponse.json({ code: 'NOT_FOUND' }, { status: 404 })
      const own = opportunities.filter((item) => item.organization.id === organization.id)
      return HttpResponse.json({ id: organization.id, department: 'Lima', district: null,
        opportunityCount: own.length, removedCount: own.filter((item) => item.status === 'removed').length,
        applicationCount: 0, opportunities: own.map((item) => ({ id: item.id, title: item.title, status: item.status })) })
    }),
    http.get(url('/admin/users/:id/overview'), ({ params }) => {
      const user = users.find((item) => item.id === params.id)
      if (!user) return HttpResponse.json({ code: 'NOT_FOUND' }, { status: 404 })
      return HttpResponse.json({ id: user.id, displayName: user.displayName ?? null,
        department: user.department ?? null, district: user.district ?? null, hasCv: false, hasProfile: user.id === 'u-1', applicationCount: 0, acceptedCount: 0,
        reportCount: 0, lastApplication: null })
    }),
    http.get(url('/organizaciones/:id'), ({ params }) => {
      const organization = organizations.find((item) => item.id === params.id)
      if (!organization) return HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'not found' }, { status: 404 })
      return HttpResponse.json({ id: organization.id, name: organization.name, description: null, category: null, department: 'Lima', province: 'Lima', district: null, logoUrl: null, galleryUrls: [], socialLinks: [], publishedOpportunities: opportunities.filter((item) => item.organization.id === organization.id && item.status === 'published').map((item) => ({ id: item.id, title: item.title, area: 'Lima' })) })
    }),
    http.get(url('/admin/organizations'), ({ request }) => HttpResponse.json(page(organizations.map((organization) => ({ ...organization, department: 'Lima', district: null, opportunityCount: opportunities.filter((item) => item.organization.id === organization.id).length })), request))),
    http.post(url('/admin/organizations'), async ({ request }) => {
      const body = await bodyOf(request)
      const manager = {
        id: next('manager'),
        email: String(body.managerEmail),
        displayName: `${String(body.managerFirstName)} ${String(body.managerLastName)}`,
      }
      const organization: FakeOrganization = { id: next('org'), name: String(body.name), isActive: true, managers: [manager], createdAt: NOW }
      organizations.push(organization)
      const { createdAt: _createdAt, ...created } = organization
      return HttpResponse.json(created, { status: 201 })
    }),
    http.patch(url('/admin/organizations/:id/status'), async ({ params, request }) => {
      const organization = organizations.find((o) => o.id === params.id)
      if (!organization) return HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'not found' }, { status: 404 })
      organization.isActive = Boolean((await bodyOf(request)).isActive)
      return HttpResponse.json({ id: organization.id, isActive: organization.isActive })
    }),

    http.get(url('/admin/users'), ({ request }) => {
      const role = new URL(request.url).searchParams.get('role')
      return HttpResponse.json(page(users.filter((u) => !role || u.role === role), request))
    }),
    http.patch(url('/admin/users/:id/status'), async ({ params, request }) => {
      const user = users.find((u) => u.id === params.id)
      if (!user) return HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'not found' }, { status: 404 })
      user.isActive = Boolean((await bodyOf(request)).isActive)
      return HttpResponse.json({ id: user.id, isActive: user.isActive })
    }),
    http.get(url('/admin/users/:id/audit'), ({ params, request }) =>
      HttpResponse.json(page(audit.filter((event) => event.actorId === params.id || event.resourceId === params.id), request)),
    ),

    http.get(url('/admin/opportunities'), ({ request }) => {
      const status = new URL(request.url).searchParams.get('status')
      return HttpResponse.json(page(opportunities.filter((o) => !status || o.status === status), request))
    }),
    http.get(url('/admin/opportunities/:id'), ({ params }) => {
      const opportunity = opportunities.find((item) => item.id === params.id)
      return opportunity ? HttpResponse.json(opportunity) : HttpResponse.json({ code: 'NOT_FOUND' }, { status: 404 })
    }),
    http.patch(url('/admin/opportunities/:id/removal'), async ({ params, request }) => {
      const opportunity = opportunities.find((o) => o.id === params.id)
      if (!opportunity || opportunity.status !== 'published') return notEditable()
      opportunity.status = 'removed'
      opportunity.removal = { reason: String((await bodyOf(request)).reason), origin: 'admin', removedAt: NOW }
      return new HttpResponse(null, { status: 204 })
    }),
    http.get(url('/admin/reports'), () => HttpResponse.json(pendingGroups())),
    http.patch(url('/admin/reports/:id/resolve'), async ({ params, request }) => {
      const report = reports.find((item) => item.id === params.id)
      if (!report || report.status !== 'pending') return HttpResponse.json({ statusCode: 404, code: 'NOT_FOUND', message: 'not found' }, { status: 404 })
      const body = await bodyOf(request)
      if (body.decision === 'uphold') {
        const opportunity = opportunities.find((item) => item.id === report.opportunityId)!
        opportunity.status = 'removed'
        opportunity.removal = { reason: String(body.reason), origin: 'report', removedAt: NOW }
        for (const item of reports) if (item.opportunityId === report.opportunityId && item.status === 'pending') item.status = 'upheld'
      } else report.status = 'dismissed'
      return HttpResponse.json({ id: report.id, status: report.status })
    }),
  ]

  return {
    handlers,
    organization: (name: string) => organizations.find((o) => o.name === name),
    user: (email: string) => users.find((u) => u.email === email),
    opportunity: (id: string) => opportunities.find((o) => o.id === id),
    pendingReports: pendingGroups,
  }
}

export type AdminBackend = ReturnType<typeof createAdminBackend>
