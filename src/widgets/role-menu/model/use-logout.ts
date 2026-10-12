import { useNavigate } from 'react-router'
import { endSession, getRefreshToken } from '@/entities/session'
import { ROUTES } from '@/shared/config'
import { requestLogout } from '../api/logout'

/**
 * Asks the backend to revoke the session and clears it locally right away:
 * the person is not kept waiting, and the local session ends even if the
 * backend does not answer. Other tabs follow through the storage event.
 */
export function useLogout(): () => void {
  const navigate = useNavigate()

  return () => {
    const refreshToken = getRefreshToken()
    endSession()
    navigate(ROUTES.login, { replace: true })
    if (refreshToken) void requestLogout(refreshToken).catch(() => undefined)
  }
}
