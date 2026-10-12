import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { render } from 'vitest-browser-react'
import { LocationProbe } from './LocationProbe'

export interface RenderRouteOptions {
  /** Route pattern of the element under test. */
  path: string
  initialEntry?: string | { pathname: string; state?: unknown }
  /** Other routes the test needs; any other path shows the LocationProbe. */
  routes?: { path: string; element: ReactNode }[]
}

export async function renderRoute(element: ReactNode, options: RenderRouteOptions) {
  const router = createMemoryRouter(
    [
      { path: options.path, element },
      ...(options.routes ?? []),
      { path: '*', element: <LocationProbe /> },
    ],
    { initialEntries: [options.initialEntry ?? options.path] },
  )
  const screen = await render(<RouterProvider router={router} />)
  return { router, screen }
}
