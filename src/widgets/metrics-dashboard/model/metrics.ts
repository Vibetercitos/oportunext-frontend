import { z } from 'zod'

const countRate = z.object({ numerator: z.number(), denominator: z.number(), rate: z.number().nullable() })
const demandItem = z.object({ name: z.string(), count: z.number() })

export const metricsReportSchema = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
  calculatedAt: z.string(),
  availableFrom: z.record(z.string(), z.string()),
  native: z.object({
    views: z.number(), uniqueVisitors: z.number(), applications: z.number(),
    accepted: z.number(), rejected: z.number(), withdrawn: z.number(),
    acceptance: countRate, withdrawal: countRate,
    demand: z.object({ causes: z.array(demandItem), skills: z.array(demandItem) }),
    matching: z.object({
      impressions: z.number(), clicks: z.number(),
      attributedApplications: z.number(), attributedAcceptances: z.number(),
      clickThrough: countRate, applicationConversion: countRate, acceptanceConversion: countRate,
    }),
  }),
  external: z.object({ views: z.number(), uniqueVisitors: z.number(), outboundClicks: z.number() }).nullable(),
})

export type MetricsReport = z.infer<typeof metricsReportSchema>
export type CountRate = z.infer<typeof countRate>

const lima = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' })
export function defaultMetricsRange(now = new Date()) {
  const to = lima.format(now)
  const fromDate = new Date(`${to}T00:00:00Z`)
  fromDate.setUTCDate(fromDate.getUTCDate() - 29)
  return { from: fromDate.toISOString().slice(0, 10), to }
}

export function validMetricsRange(from: string, to: string, now = new Date()): boolean {
  const first = Date.parse(`${from}T00:00:00Z`)
  const last = Date.parse(`${to}T00:00:00Z`)
  const today = lima.format(now)
  const earliest = new Date(`${today}T00:00:00Z`)
  earliest.setUTCFullYear(earliest.getUTCFullYear() - 1)
  return Number.isFinite(first) && Number.isFinite(last) && first <= last &&
    (last - first) / 86_400_000 < 90 && to <= today && first >= earliest.getTime()
}
