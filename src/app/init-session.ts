import {
  endSession,
  getAccessToken,
  refreshSession,
  restoreSession,
  syncSessionAcrossTabs,
} from '@/entities/session'
import { configureApi } from '@/shared/api'

/**
 * Gives the HTTP client the session behavior (shared cannot import entities),
 * keeps tabs in sync and restores the session after a reload.
 */
export function initSession(): void {
  configureApi({
    getAccessToken,
    refreshSession,
    onSessionExpired: endSession,
  })
  syncSessionAcrossTabs()
  void restoreSession()
}
