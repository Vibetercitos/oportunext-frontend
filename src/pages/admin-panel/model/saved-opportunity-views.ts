import type { OpportunityStatus } from '@/entities/convocatoria'

export type OpportunityViewTab = 'all' | 'reported' | 'closing'
export type OpportunityViewSort = 'title' | 'endDate'

export interface SavedOpportunityView {
  id: string
  name: string
  status: OpportunityStatus | 'all'
  view: OpportunityViewTab
  search: string
  department: string
  sort: OpportunityViewSort
}

const STORAGE_KEY = 'admin-opportunity-saved-views-v1'
const LEGACY_KEY = 'admin-opportunity-view'
const statuses = ['all', 'draft', 'published', 'closed', 'removed']
const tabs = ['all', 'reported', 'closing']
const sorts = ['title', 'endDate']

function isSavedView(value: unknown): value is SavedOpportunityView {
  if (!value || typeof value !== 'object') return false
  const view = value as Record<string, unknown>
  return typeof view.id === 'string' && typeof view.name === 'string' && view.name.trim().length > 0
    && statuses.includes(String(view.status)) && tabs.includes(String(view.view))
    && sorts.includes(String(view.sort)) && typeof view.search === 'string' && typeof view.department === 'string'
}

export function readSavedOpportunityViews(): SavedOpportunityView[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored !== null) {
      const parsed: unknown = JSON.parse(stored)
      return Array.isArray(parsed) ? parsed.filter(isSavedView) : []
    }
    const legacy: unknown = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null')
    if (!legacy || typeof legacy !== 'object') return []
    const old = legacy as Record<string, unknown>
    const migrated = { id: 'legacy-view', name: 'Mi vista', status: old.status, view: old.view, sort: old.sort, search: '', department: 'all' }
    return isSavedView(migrated) ? [migrated] : []
  } catch {
    return []
  }
}

export function writeSavedOpportunityViews(views: SavedOpportunityView[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(views))
    return true
  } catch {
    return false
  }
}
