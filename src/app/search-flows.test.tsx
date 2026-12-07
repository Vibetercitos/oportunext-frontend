import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createIdentityBackend, type IdentityBackend } from '@test/msw/identity-backend'
import { createSearchBackend, fakeOpportunity, type SearchBackend, WANCHAQ } from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { endSession, getAccessToken, refreshSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { routes } from './routes/routes'

let identity: IdentityBackend
let search: SearchBackend

beforeEach(() => {
  identity = createIdentityBackend()
  search = createSearchBackend([
    fakeOpportunity({ title: 'Huerto comunitario', category: 'environment' }),
    fakeOpportunity({ title: 'Mentoría escolar', category: 'education' }),
    fakeOpportunity({
      title: 'Lectura en Miraflores',
      category: 'education',
      point: { lat: -12.121667, lng: -77.029167 },
      place: { district: 'Miraflores', province: 'Lima', department: 'Lima' },
      districtCode: '150122',
    }),
  ])
  worker.use(...identity.handlers, ...search.handlers)
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  startSession(identity.sessionFor(identity.addUser({ email: 'ana@correo.com' })))
})

afterEach(() => {
  vi.restoreAllMocks()
})

async function openApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await render(<RouterProvider router={router} />)
  return router
}

const results = () => page.getByRole('region', { name: 'Resultados' })

describe('Búsqueda de convocatorias (integración)', () => {
  it('buscar con filtros → cambiar a mapa → los mismos resultados como marcadores → abrir el detalle', async () => {
    const router = await openApp('/opportunities')
    await expect.element(results().getByRole('article', { name: 'Huerto comunitario' })).toBeVisible()

    await page.getByRole('button', { name: 'Educación' }).click()
    await expect.element(results().getByRole('article', { name: 'Huerto comunitario' })).not.toBeInTheDocument()

    await page.getByRole('radio', { name: 'Mapa' }).click()
    const map = page.getByRole('region', { name: 'Mapa de convocatorias' })
    await expect.element(map.getByRole('button', { name: '1. Lectura en Miraflores' })).toBeVisible()
    await expect.element(map.getByRole('button', { name: '2. Mentoría escolar' })).toBeVisible()
    expect(map.getByRole('button', { name: /Huerto/ }).elements()).toHaveLength(0)

    await map.getByRole('button', { name: '2. Mentoría escolar' }).click()
    await page.getByRole('dialog', { name: 'Resumen de Mentoría escolar' }).getByRole('link', { name: 'Abrir detalle' }).click()

    await expect.element(page.getByRole('heading', { level: 1, name: 'Mentoría escolar' })).toBeVisible()
    expect(router.state.location.pathname).toMatch(/^\/opportunities\/[0-9a-f-]+$/)

    await page.getByRole('link', { name: '← Volver a descubrir' }).click()
    await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent('Hay 3 oportunidades para ti')
  })

  it('"cerca de mí" sin dar permiso usa el distrito del perfil', async () => {
    vi.spyOn(navigator.geolocation, 'getCurrentPosition').mockImplementation((_success, error) =>
      error?.({ code: 1, message: 'denied' } as GeolocationPositionError),
    )
    search.state.profilePoint = { ...WANCHAQ, place: 'Wanchaq, Cusco' }
    await openApp('/opportunities')

    await page.getByRole('switch', { name: 'Cerca de mí' }).click()

    await expect.element(page.getByText('Wanchaq, Cusco · el distrito de tu perfil')).toBeVisible()
    await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent('Hay 2 oportunidades cerca de ti')
    expect(search.state.requests.at(-1)?.get('near')).toBe('profile')
    await expect
      .element(results().getByRole('article', { name: 'Huerto comunitario' }).getByText('a 0 km de ti'))
      .toBeVisible()
  })
})
