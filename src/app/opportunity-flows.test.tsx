import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createIdentityBackend, type IdentityBackend } from '@test/msw/identity-backend'
import { createOpportunityBackend, daysFromToday, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import { endSession, getAccessToken, refreshSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { routes } from './routes/routes'

let identity: IdentityBackend
let opportunities: OpportunityBackend

beforeEach(() => {
  identity = createIdentityBackend()
  opportunities = createOpportunityBackend({ id: 'o1', name: 'Techo Perú' })
  worker.use(...identity.handlers, ...opportunities.handlers)
  configureApi({ getAccessToken, refreshSession, onSessionExpired: endSession })
  const manager = identity.addUser({
    email: 'gestor@techo.org',
    role: 'manager',
    organization: { id: 'o1', name: 'Techo Perú' },
  })
  startSession(identity.sessionFor(manager))
})

async function openApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await render(<RouterProvider router={router} />)
  return router
}

describe('Gestión de convocatorias (integración)', () => {
  it('borrador → imagen principal → ubicar en Cusco y ajustar → publicar → aparece en "Mis convocatorias"', async () => {
    const router = await openApp('/manager/opportunities')
    await expect.element(page.getByText('Todavía no tienes convocatorias')).toBeVisible()
    await page.getByRole('link', { name: '+ Nueva' }).click()

    await page.getByLabelText('Título *').fill('Apoyo escolar en Wanchaq')
    await page
      .getByLabelText('Elegir imagen principal')
      .upload(new File([new Uint8Array(2048)], 'portada.png', { type: 'image/png' }))
    await expect.element(page.getByRole('img', { name: 'Imagen principal' })).toBeVisible()
    await expect.poll(() => router.state.location.pathname).toMatch(/\/edit$/)

    await page.getByLabelText('Descripción *').fill('Reforzamiento de matemática para primaria.')
    await page.getByRole('button', { name: 'Educación' }).click()
    await page.getByRole('button', { name: 'Paciencia' }).click()
    await page.getByLabelText('Requisitos *').fill('Mayor de 18 años.')
    await page.getByLabelText('Horario *').fill('Sábados de 9:00 a 12:00')
    await page.getByRole('button', { name: 'Fines de semana' }).click()
    await page.getByLabelText('Cupos *').fill('10')
    await page.getByLabelText('Inicio *').fill(daysFromToday(10))
    await page.getByLabelText('Cierre *').fill(daysFromToday(40))

    await page.getByLabelText('Departamento *').selectOptions('Cusco')
    await page.getByLabelText('Provincia *').selectOptions('Cusco')
    await page.getByLabelText('Distrito *').selectOptions('Wanchaq')
    await page.getByLabelText('Dirección *').fill('Av. Tullumayo 123')
    await page.getByRole('button', { name: 'Ubicar' }).click()
    await expect.element(page.getByText('Ubicamos la dirección', { exact: false })).toBeVisible()
    await page.getByRole('region', { name: 'Mapa de la ubicación' }).click({ position: { x: 300, y: 80 } })

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()

    await expect.element(page.getByRole('heading', { name: 'Tus convocatorias' })).toBeVisible()
    await expect.element(page.getByText('"Apoyo escolar en Wanchaq" está publicada.')).toBeVisible()
    const card = page.getByRole('article', { name: 'Apoyo escolar en Wanchaq' })
    await expect.element(card.getByText('Publicada', { exact: true })).toBeVisible()
    await expect.element(card.getByText(/^publicada el .+ · Wanchaq$/)).toBeVisible()

    const [published] = opportunities.all()
    expect(published).toMatchObject({ status: 'published', location: { district: 'Wanchaq' } })
    expect(published.coverImage).not.toBeNull()
    expect(published.location!.lat).toBeGreaterThan(-13.5208)
  })

  it('una convocatoria dada de baja muestra el motivo y no se puede editar', async () => {
    const removed = opportunities.seed({
      title: 'Colecta de útiles escolares',
      status: 'removed',
      removal: { reason: 'Cobro de dinero al voluntario', origin: 'admin', removedAt: new Date().toISOString() },
    })
    const router = await openApp('/manager/opportunities')

    const card = page.getByRole('article', { name: 'Colecta de útiles escolares' })
    await expect
      .element(card.getByText('Cobro de dinero al voluntario · baja por decisión del administrador.'))
      .toBeVisible()

    await router.navigate(`/manager/opportunities/${removed.id}/edit`)
    await expect.element(page.getByText('ya no se puede modificar porque fue dada de baja', { exact: false })).toBeVisible()
    await expect.element(page.getByLabelText('Título *')).not.toBeInTheDocument()
  })
})
