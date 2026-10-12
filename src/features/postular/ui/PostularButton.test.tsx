import { render, screen } from '@vitest/browser/react'
import { describe, expect, it } from 'vitest'
import { createApplicationsBackend } from '../../../../test/msw/applications-backend'
import { createProfileBackend } from '../../../../test/msw/profile-backend'
import { renderRoute } from '../../../../test/support/render-route'
import { PostularButton } from './PostularButton'

describe('features/postular', () => {
  it('opens confirmation modal and completes application when profile is complete', async () => {
    const profileBackend = createProfileBackend()
    const appBackend = createApplicationsBackend()

    // Complete mandatory fields for complete profile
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

    // Incomplete profile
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

  it('handles ALREADY_APPLIED error gracefully', async () => {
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
      experience: '2 años',
      bio: 'Bio',
      availability: 'flexible',
    })

    // Pre-populate application
    appBackend.addPostulacion({
      id: 'post-1',
      convocatoriaId: 'conv-1',
      convocatoriaTitulo: 'Taller de Lectura',
      organizacionNombre: 'Casa de la Juventud',
      estado: 'enviada',
      fechaPostulacion: new Date().toISOString(),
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
    await screen.getByRole('button', { name: 'Confirmar postulación' }).click()

    await expect.element(screen.getByText('Ya has postulado previamente a esta convocatoria.')).toBeVisible()
  })
})
