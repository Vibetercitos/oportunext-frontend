import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { renderRoute } from '@test/support/render-route'
import { RetirarPostulacionButton } from './RetirarPostulacionButton'

describe('entities/postulacion - RetirarPostulacionButton', () => {
  it('allows withdrawing an active application', async () => {
    const onRetirado = vi.fn()

    await renderRoute(
      <RetirarPostulacionButton
        postulacionId="post-1"
        estado="enviada"
        onRetiradoExitoso={onRetirado}
      />,
      { path: '/' },
    )

    await page.getByRole('button', { name: 'Retirar postulación' }).click()
    await expect.element(page.getByText('¿Retirar esta postulación?')).toBeVisible()

    await page.getByRole('button', { name: 'Sí, retirar' }).click()
    expect(onRetirado).toHaveBeenCalledOnce()
  })

  it('hides button when application is already accepted or rejected', async () => {
    await renderRoute(
      <RetirarPostulacionButton postulacionId="post-1" estado="aceptada" />,
      { path: '/' },
    )

    await expect.element(page.getByRole('button', { name: 'Retirar postulación' })).not.toBeInTheDocument()
  })
})
