import { NavLink } from 'react-router'

export interface TabNavItem {
  label: string
  to: string
}

export interface TabNavProps {
  /** Accessible name of the navigation. */
  label: string
  items: TabNavItem[]
}

/** Segmented-looking navigation between sibling screens (each tab is a link). */
export function TabNav({ label, items }: TabNavProps) {
  return (
    <nav aria-label={label}>
      <ul
        className="grid gap-1 rounded-md border border-line bg-paper p-1"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              replace
              className={({ isActive }) =>
                `focus-ring flex min-h-11 items-center justify-center rounded-sm text-sm font-semibold no-underline transition ${
                  isActive ? 'bg-surface text-ink shadow-soft' : 'text-muted hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
