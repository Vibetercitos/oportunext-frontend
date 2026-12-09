import { apiRequest } from '@/shared/api'

export type OnboardingRole = 'volunteer' | 'manager'
export type Step = 'pending' | 'completed' | 'omitted'
export type Action = 'claim_welcome' | 'start' | 'resume' | 'dismiss' | 'reconcile' | 'explore'
  | 'review_organization' | 'skip_organization_review' | 'acknowledge_completion'
  | 'tour_resume' | 'tour_pause' | 'tour_next' | 'tour_back' | 'tour_finish'

export type Progress = {
  status: 'not_started' | 'in_progress' | 'dismissed' | 'completed'
  welcomeEligible: boolean
  welcomeGranted?: boolean
  completionPending: boolean
  tourStep: number
  tourPaused: boolean
  tourFinished: boolean
} & (
  { role: 'volunteer'; steps: { volunteer_profile: Step; explore_opportunities: Step } }
  | { role: 'manager'; steps: { organization_profile: Step; first_opportunity: Step } }
)

export function readProgress(signal: AbortSignal) {
  return apiRequest<Progress>('/onboarding/me', { signal })
}

export function applyAction(action: Action, signal: AbortSignal) {
  return apiRequest<Progress>('/onboarding/me/actions', { method: 'POST', body: { action }, signal })
}
