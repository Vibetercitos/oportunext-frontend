import { http, HttpResponse } from 'msw'
import { API_URL } from '@/shared/config'
import type { Action, OnboardingRole, Progress } from '@/features/onboarding'

function initial(role: OnboardingRole, eligible: boolean): Progress {
  const shared = { status: 'not_started' as const, welcomeEligible: eligible, completionPending: false,
    tourStep: 0, tourPaused: true, tourFinished: false }
  return role === 'volunteer'
    ? { ...shared, role, steps: { volunteer_profile: 'pending', explore_opportunities: 'pending' } }
    : { ...shared, role, steps: { organization_profile: 'pending', first_opportunity: 'pending' } }
}

export function createOnboardingBackend(role: OnboardingRole, { eligible = true, scope = () => 'account' }: { eligible?: boolean; scope?: () => string } = {}) {
  const accounts = new Map<string, Progress>()
  const actions: Action[] = []
  const controls = { milestone: false, failRead: false, failWrite: false, reads: 0 }
  const current = () => accounts.get(scope()) ?? initial(role, eligible)
  const error = () => HttpResponse.json({ statusCode: 503, code: 'SERVICE_UNAVAILABLE', message: 'Unavailable' }, { status: 503 })
  const handlers = [
    http.get(`${API_URL}/onboarding/me`, () => {
      controls.reads++
      return controls.failRead ? error() : HttpResponse.json(current())
    }),
    http.post(`${API_URL}/onboarding/me/actions`, async ({ request }) => {
      const { action } = await request.json() as { action: Action }
      actions.push(action)
      if (controls.failWrite) return error()
      const progress = structuredClone(current())
      if (action === 'claim_welcome') {
        const welcomeGranted = progress.welcomeEligible
        progress.welcomeEligible = false
        accounts.set(scope(), progress)
        return HttpResponse.json({ ...progress, welcomeGranted })
      }
      if (action.startsWith('tour_')) {
        if (action === 'tour_resume') progress.tourPaused = false
        if (action === 'tour_pause') progress.tourPaused = true
        if (action === 'tour_next' && !progress.tourPaused) progress.tourStep = Math.min(3, progress.tourStep + 1)
        if (action === 'tour_back' && !progress.tourPaused) progress.tourStep = Math.max(0, progress.tourStep - 1)
        if (action === 'tour_finish' && !progress.tourPaused && progress.tourStep === 3) {
          progress.tourFinished = true
          progress.tourPaused = true
        }
        accounts.set(scope(), progress)
        return HttpResponse.json(progress)
      }
      if (progress.status === 'completed') {
        if (action === 'acknowledge_completion') progress.completionPending = false
      } else if (action === 'dismiss') {
        progress.status = 'dismissed'
      } else {
        if (action === 'start' || action === 'resume') progress.status = 'in_progress'
        if (progress.status === 'in_progress') {
          if (progress.role === 'volunteer') {
            if (controls.milestone) progress.steps.volunteer_profile = 'completed'
            if (action === 'explore') progress.steps.explore_opportunities = 'completed'
          } else {
            if (controls.milestone) progress.steps.first_opportunity = 'completed'
            if (action === 'review_organization' && progress.steps.organization_profile === 'pending') progress.steps.organization_profile = 'completed'
            if (action === 'skip_organization_review' && progress.steps.organization_profile === 'pending') progress.steps.organization_profile = 'omitted'
          }
          if (Object.values(progress.steps).every((step) => step !== 'pending')) {
            progress.status = 'completed'
            progress.completionPending = true
          }
        }
      }
      if (progress.status !== 'not_started') progress.welcomeEligible = false
      accounts.set(scope(), progress)
      return HttpResponse.json(progress)
    }),
  ]
  return { controls, handlers, actions, current }
}
