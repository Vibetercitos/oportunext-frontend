import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderRoute } from '@test/support/render-route'
import { GestorPostulantesPage } from './GestorPostulantesPage'

describe('pages/gestor-postulantes', () => {
  it('displays page title', async () => {
    await renderRoute(<GestorPostulantesPage />, { path: '/' })

    await expect.element(page.getByText('Postulantes de la convocatoria')).toBeVisible()
  })
})
