import { render, screen } from '@vitest/browser/react'
import { describe, expect, it } from 'vitest'
import { createApplicationsBackend } from '../../../../test/msw/applications-backend'
import { renderRoute } from '../../../../test/support/render-route'
import { GestorPostulantesPage } from './GestorPostulantesPage'

describe('pages/gestor-postulantes', () => {
  it('displays empty state when convocatoria has no applicants', async () => {
    const appBackend = createApplicationsBackend()

    renderRoute(<GestorPostulantesPage />, {
      mswHandlers: appBackend.handlers,
    })

    await expect
      .element(screen.getByText('Aún no hay postulantes en esta convocatoria'))
      .toBeVisible()
  })

  it('lists applicants and allows inspecting profile and updating state', async () => {
    const appBackend = createApplicationsBackend()

    appBackend.setPostulantes('conv-1', [
      {
        id: 'prof-1',
        voluntarioId: 'vol-1',
        postulacionId: 'post-1',
        estado: 'enviada',
        fechaPostulacion: '2026-10-11T12:00:00.000Z',
        firstName: 'María',
        lastName: 'Gómez',
        email: 'maria@test.com',
        documentType: 'DNI',
        documentNumber: '87654321',
        department: 'Cusco',
        province: 'Cusco',
        district: 'Santiago',
        skills: [{ label: 'Lectura', source: 'catalog' }],
        interests: ['educacion'],
        experience: '1 año',
        bio: 'Voluntaria entusiasta',
        availability: 'flexible',
        cvUrl: 'https://cdn.test/cv-maria.pdf',
        hasCv: true,
      },
    ])

    renderRoute(<GestorPostulantesPage />, {
      mswHandlers: appBackend.handlers,
    })

    await expect.element(screen.getByText('María Gómez')).toBeVisible()
    await expect.element(screen.getByText('maria@test.com')).toBeVisible()

    // Open profile modal
    await screen.getByRole('button', { name: 'Ver perfil y CV' }).click()
    await expect.element(screen.getByText('Voluntaria entusiasta')).toBeVisible()
    await screen.getByRole('button', { name: 'Cerrar' }).click()

    // Accept applicant
    await screen.getByRole('button', { name: 'Aceptar' }).click()
    await expect.element(screen.getByText('Aceptada')).toBeVisible()
  })
})
