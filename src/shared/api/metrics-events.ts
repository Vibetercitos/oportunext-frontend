import { apiRequest } from './client'

const KEY = 'oxtunity-metrics-visitor-v1'
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000
let fallback: { id: string; expiresAt: number } | null = null

function visitorId(): string {
  const now = Date.now()
  try {
    const stored = localStorage.getItem(KEY)
    const parsed = stored ? JSON.parse(stored) as { id?: string; expiresAt?: number } : null
    if (parsed?.id && parsed.expiresAt && parsed.expiresAt > now) return parsed.id
    const next = { id: crypto.randomUUID(), expiresAt: now + THIRTY_DAYS_MS }
    localStorage.setItem(KEY, JSON.stringify(next))
    return next.id
  } catch {
    if (fallback && fallback.expiresAt > now) return fallback.id
    fallback = { id: crypto.randomUUID(), expiresAt: now + THIRTY_DAYS_MS }
    return fallback.id
  }
}

export const metricsEvents = {
  view: (opportunityId: string, eventId: string) =>
    apiRequest(`/opportunities/${encodeURIComponent(opportunityId)}/views`, {
      method: 'POST', auth: false, body: { eventId, visitorId: visitorId() },
    }),
  outboundClick: (opportunityId: string, eventId: string) =>
    apiRequest(`/opportunities/${encodeURIComponent(opportunityId)}/outbound-clicks`, {
      method: 'POST', auth: false, body: { eventId },
    }),
}
