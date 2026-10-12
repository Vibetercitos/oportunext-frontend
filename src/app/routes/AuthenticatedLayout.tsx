import { Outlet } from 'react-router'
import { RoleMenu } from '@/widgets/role-menu'

export function AuthenticatedLayout() {
  return (
    <>
      <RoleMenu />
      <Outlet />
    </>
  )
}
