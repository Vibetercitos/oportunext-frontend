import { useLogout } from '../model/use-logout'

export function LogoutButton() {
  const logout = useLogout()

  return (
    <button
      type="button"
      onClick={logout}
      className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100"
    >
      Cerrar sesión
    </button>
  )
}
