import { Outlet, useLocation } from 'react-router'
import { useSession } from '@/entities/session'
import { OnboardingTour } from '@/features/onboarding'
import { RoleMenu, VisitorMenu } from '@/widgets/role-menu'

export function AuthenticatedLayout() {
  const location = useLocation()
  const { status } = useSession()
  return (
    <>
      {status === 'anonymous' && <VisitorMenu />}
      {!location.pathname.startsWith('/admin') && <RoleMenu />}
      <Outlet />
      <OnboardingTour />
    </>
  )
}
