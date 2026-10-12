import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

/**
 * Reads the token of an email link (`#token=...`) once and removes it from the
 * address bar by replacing the history entry, so it stays neither visible nor
 * in the tab's history.
 */
export function useLinkToken(): string | null {
  const location = useLocation()
  const navigate = useNavigate()
  const [token] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).get('token'),
  )

  useEffect(() => {
    if (location.hash) {
      navigate({ pathname: location.pathname, search: location.search }, { replace: true })
    }
  }, [location.hash, location.pathname, location.search, navigate])

  return token
}
