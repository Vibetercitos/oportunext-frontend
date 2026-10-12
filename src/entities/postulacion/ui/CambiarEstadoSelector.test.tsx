import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { renderRoute } from '@test/support/render-route'
import { CambiarEstadoSelector } from './CambiarEstadoSelector'

describe('entities/postulacion - CambiarEstadoSelector', () => {
  it('allows gestor to accept an application', async () => {
    const onCambiado = vi.fn()

    await renderRoute(
      <CambiarEstadoSelector
        postulacionId="post-1"
        estadoActual="enviada"
        onEstadoCambiado={onCambiado}
      />,
      { path: '/' },
    )

    await page.getByRole('button', { name: 'Aceptar' }).click()
    expect(onCambiado).toHaveBeenCalledWith('aceptada')
  })
})
