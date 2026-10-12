import { render, screen } from '@vitest/browser/react'
import { describe, expect, it } from 'vitest'
import { createApplicationsBackend } from '../../../../test/msw/applications-backend'
import { renderRoute } from '../../../../test/support/render-route'
import { MisPostulacionesPage } from './MisPostulacionesPage'

describe('pages/mis-postulaciones', () => {
  it('displays empty state when user has no applications', async () => {
    const appBackend = createApplicationsBackend()

    renderRoute(<MisPostulacionesPage />, {
      mswHandlers: appBackend.handlers,
    })

    await expect
      .element(screen.getByText('Aún no te has postulado a ninguna convocatoria'))
      .toBeVisible()
  })

  it('displays active applications and handles withdrawal', async () => {
    const appBackend = createApplicationsBackend()
    appBackend.addPostulacion({
      id: 'post-1',
      convocatoriaId: 'conv-1',
      convocatoriaTitulo: 'Taller de Lectura',
      organizacionNombre: 'Casa de la Juventud',
      estado: 'enviada',
      fechaPostulacion: '2026-10-10T10:00:00.000Z',
    })

    renderRoute(<MisPostulacionesPage />, {
      mswHandlers: appBackend.handlers,
    })

    await expect.element(screen.getByText('Taller de Lectura')).toBeVisible()
    await expect.element(screen.getByText('Casa de la Juventud')).toBeVisible()

    await screen.getByRole('button', { name: 'Retirar postulación' }).click()
    await screen.getByRole('button', { name: 'Sí, retirar' }).click()

    await expect.element(screen.getByText('3. Decisión: Retirada')).toBeVisible()
  })
})
