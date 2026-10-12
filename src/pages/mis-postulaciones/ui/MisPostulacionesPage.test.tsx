import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderRoute } from '@test/support/render-route'
import { MisPostulacionesPage } from './MisPostulacionesPage'

describe('pages/mis-postulaciones', () => {
  it('displays page title', async () => {
    await renderRoute(<MisPostulacionesPage />, { path: '/' })

    await expect.element(page.getByText('Mis postulaciones')).toBeVisible()
  })
})
