import { useLocation } from 'react-router'

/** Shows where the app navigated, to assert redirects in page tests. */
export function LocationProbe() {
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice
  return (
    <div>
      <p data-testid="location">{location.pathname + location.search}</p>
      {notice && <p data-testid="notice">{notice}</p>}
    </div>
  )
}
