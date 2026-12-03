export type OnboardingDestination = 'profile' | 'organization' | 'opportunity'

export function onboardingEnabled() {
  return import.meta.env.VITE_ONBOARDING_ENABLED === 'true'
}

export function onboardingDestination(state: unknown): OnboardingDestination | undefined {
  if (!onboardingEnabled() || typeof state !== 'object' || state === null || !('onboarding' in state)) return
  const value = state.onboarding
  if (value === 'profile' || value === 'organization' || value === 'opportunity') return value
}
