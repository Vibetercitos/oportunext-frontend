import { render, screen } from '@vitest/browser/react'
import { describe, expect, it } from 'vitest'
import { createApplicationsBackend } from '../../../../test/msw/applications-backend'
import { createProfileBackend } from '../../../../test/msw/profile-backend'
import { renderRoute } from '../../../../test/support/render-route'
import { PostularButton } from './PostularButton'

describe('entities/postulacion - PostularButton', () => {
  it('opens confirmation modal and completes application when profile is complete', async () => {
    const profileBackend = createProfileBackend()
    const appBackend = createApplicationsBackend()

    profileBackend.setProfile({
      firstName: 'Ana',
      lastName: 'Torres',
      documentType: 'DNI',
      documentNumber: '71234567',
      birthDate: '1998-05-12',
      department: 'Cusco',
      province: 'Cusco',
      district: 'Santiago',
      profilePhotoUrl: 'https://cdn.test/photo.jpg',
      skills: [{ label: 'Lectura', source: 'catalog' }],
      interests: ['educacion'],
      experience: '2 años en voluntariados',
      bio: 'Apasionada por la lectura',
      availability: 'flexible',
    })

    renderRoute(
      <PostularButton
        convocatoriaId="conv-1"
        convocatoriaTitulo="Taller de Lectura"
        organizacionNombre="Casa de la Juventud"
      />,
      { mswHandlers: [...profileBackend.handlers, ...appBackend.handlers] },
    )

    await screen.getByRole('button', { name: 'Postular a esta convocatoria' }).click()
    await expect.element(screen.getByText('Confirmar postulación')).toBeVisible()
    await screen.getByRole('button', { name: 'Confirmar postulación' }).click()
    await expect.element(screen.getByText('Postulación enviada')).toBeVisible()
  })

  it('shows incomplete profile modal when volunteer profile is missing fields', async () => {
    const profileBackend = createProfileBackend()
    const appBackend = createApplicationsBackend()

    profileBackend.setProfile({
      firstName: null,
    })

    renderRoute(
      <PostularButton
        convocatoriaId="conv-1"
        convocatoriaTitulo="Taller de Lectura"
        organizacionNombre="Casa de la Juventud"
      />,
      { mswHandlers: [...profileBackend.handlers, ...appBackend.handlers] },
    )

    await screen.getByRole('button', { name: 'Postular a esta convocatoria' }).click()
    await expect.element(screen.getByText('Perfil incompleto')).toBeVisible()
    await expect.element(screen.getByRole('button', { name: 'Ir a mi perfil' })).toBeVisible()
  })
})
