import { useEffect, useState } from 'react'
import { opportunityApi } from '@/features/publicar-convocatoria'
import { MetricsDashboard } from '@/widgets/metrics-dashboard'

export function GestorMetricasPage() {
  const [opportunities, setOpportunities] = useState<Array<{ id: string; title: string }>>([])
  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      const first = await opportunityApi.listMine({ page: 1, pageSize: 100 }, controller.signal)
      const items = [...first.items]
      for (let page = 2; items.length < first.total; page++) {
        const next = await opportunityApi.listMine({ page, pageSize: 100 }, controller.signal)
        if (next.items.length === 0) break
        items.push(...next.items)
      }
      if (!controller.signal.aborted) setOpportunities(items.map(({ id, title }) => ({ id, title })))
    }
    void load().catch(() => undefined)
    return () => controller.abort()
  }, [])
  return <main className="bg-paper px-5 py-8"><MetricsDashboard opportunities={opportunities} /></main>
}
