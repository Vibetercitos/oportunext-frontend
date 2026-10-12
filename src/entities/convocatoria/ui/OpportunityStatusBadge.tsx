import { Badge } from '@/shared/ui'
import { OPPORTUNITY_STATUS_META, type OpportunityStatus } from '../model/opportunity'

/** Status of an opportunity from the API; the label never relies on color alone. */
export function OpportunityStatusBadge({ status }: { status: OpportunityStatus }) {
  const meta = OPPORTUNITY_STATUS_META[status]
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}
