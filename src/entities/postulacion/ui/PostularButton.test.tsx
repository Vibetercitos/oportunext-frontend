import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderRoute } from '@test/support/render-route'
import { PostularButton } from './PostularButton'

describe('entities/postulacion - PostularButton', () => {
  it('opens confirmation modal and completes application when profile is complete', async () => {
    await renderRoute(
      <PostularButton
        convocatoriaId="conv-1"
        convocatoriaTitulo="Taller de Lectura"
        organizacionNombre="Casa de la Juventud"
      />,
      { path: '/' },
    )

    await page.getByRole('button', { name: 'Postular a esta convocatoria' }).click()
    await expect.element(page.getByText('Confirmar postulación')).toBeVisible()
    await page.getByRole('button', { name: 'Confirmar postulación' }).click()
    await expect.element(page.getByText('Postulación enviada')).toBeVisible()
  })

  it('shows incomplete profile modal when volunteer profile is missing fields', async () => {
    await renderRoute(
      <PostularButton
        convocatoriaId="conv-1"
        convocatoriaTitulo="Taller de Lectura"
        organizacionNombre="Casa de la Juventud"
      />,
      { path: '/' },
    )

    await page.getByRole('button', { name: 'Postular a esta convocatoria' }).click()
    await expect.element(page.getByText('Perfil incompleto')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Ir a mi perfil' })).toBeVisible()
  })
})
