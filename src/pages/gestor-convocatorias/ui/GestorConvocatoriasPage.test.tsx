import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createOpportunityBackend, daysFromToday, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { GestorConvocatoriasPage } from './GestorConvocatoriasPage'

let backend: OpportunityBackend

beforeEach(() => {
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: () => {} })
})

const render = () => renderRoute(<GestorConvocatoriasPage />, { path: ROUTES.myOpportunities })

describe('Mis convocatorias', () => {
  it('Ver mis convocatorias: cada una con su estado', async () => {
    backend.seed({
      title: 'Taller de lectura para niños',
      status: 'published',
      category: 'education',
      publishedAt: new Date().toISOString(),
      endDate: daysFromToday(30),
      applicationCounts: { total: 3, pendingReview: 2 },
    })
    backend.seed({ title: 'Jornada de limpieza del río' })
    backend.seed({ title: 'Campaña de invierno', status: 'closed', endDate: daysFromToday(-3) })
    await render()

    const published = page.getByRole('article', { name: 'Taller de lectura para niños' })
    await expect.element(published.getByText('Publicada', { exact: true })).toBeVisible()
    await expect.element(published.getByText('Educación')).toBeVisible()
    await expect.element(published.getByText('3 postulantes · 2 por revisar')).toBeVisible()
    await expect.element(published.getByRole('link', { name: 'Revisar postulantes' })).toBeVisible()

    const draft = page.getByRole('article', { name: 'Jornada de limpieza del río' })
    await expect.element(draft.getByText('Borrador')).toBeVisible()
    const keepEditing = draft.getByRole('link', { name: 'Seguir editando →' })
    await expect.element(keepEditing).toHaveAttribute('href', expect.stringMatching(/\/manager\/opportunities\/.+\/edit$/))

    await expect.element(page.getByRole('article', { name: 'Campaña de invierno' }).getByText('Cerrada')).toBeVisible()
  })

  it('Sin convocatorias: invita a crear la primera', async () => {
    await render()
    await expect.element(page.getByText('Todavía no tienes convocatorias')).toBeVisible()
    await expect
      .element(page.getByRole('link', { name: 'Crear mi primera convocatoria' }))
      .toHaveAttribute('href', ROUTES.newOpportunity)
  })

  it('Convocatoria dada de baja: muestra el motivo sin identificar a quién la denunció', async () => {
    backend.seed({
      title: 'Colecta de útiles escolares',
      status: 'removed',
      removal: { reason: 'Cobro de dinero al voluntario', origin: 'report', removedAt: new Date().toISOString() },
    })
    await render()

    const removed = page.getByRole('article', { name: 'Colecta de útiles escolares' })
    await expect.element(removed.getByText('Dada de baja')).toBeVisible()
    await expect
      .element(removed.getByText('Cobro de dinero al voluntario · baja tras una denuncia confirmada.'))
      .toBeVisible()
    await expect.element(removed.getByRole('link')).not.toBeInTheDocument()
  })
})
