import { useEffect, useState } from 'react'
import { MetricsDashboard } from '@/widgets/metrics-dashboard'
import { adminApi } from '../api/admin-api'
import { AdminShell } from './AdminShell'

export function AdminMetricasPage() {
  const [organizations, setOrganizations] = useState<Array<{ id: string; name: string }>>([])
  useEffect(() => {
    let active = true
    const load = async () => {
      const first = await adminApi.listOrganizations(1, 100)
      const all = [...first.items]
      for (let page = 2; (page - 1) * 100 < first.total; page++) {
        const next = await adminApi.listOrganizations(page, 100)
        all.push(...next.items)
      }
      if (active) setOrganizations(all.map(({ id, name }) => ({ id, name })))
    }
    void load().catch(() => undefined)
    return () => { active = false }
  }, [])
  return <AdminShell><MetricsDashboard scope="admin" organizations={organizations} /></AdminShell>
}
