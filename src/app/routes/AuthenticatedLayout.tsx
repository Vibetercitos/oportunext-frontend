import { Outlet, useLocation } from 'react-router'
import { RoleMenu } from '@/widgets/role-menu'

export function AuthenticatedLayout() {
  const location = useLocation()
  return (
    <>
      {!location.pathname.startsWith('/admin') && <RoleMenu />}
      <Outlet />
    </>
  )
}
