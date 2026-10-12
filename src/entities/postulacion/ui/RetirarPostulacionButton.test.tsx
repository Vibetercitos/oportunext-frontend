import { render, screen } from '@vitest/browser/react'
import { describe, expect, it, vi } from 'vitest'
import { createApplicationsBackend } from '../../../../test/msw/applications-backend'
import { renderRoute } from '../../../../test/support/render-route'
import { RetirarPostulacionButton } from './RetirarPostulacionButton'

describe('entities/postulacion - RetirarPostulacionButton', () => {
  it('allows withdrawing an active application', async () => {
    const appBackend = createApplicationsBackend()
    appBackend.addPostulacion({
      id: 'post-1',
      convocatoriaId: 'conv-1',
      convocatoriaTitulo: 'Taller de Lectura',
      organizacionNombre: 'Casa de la Juventud',
      estado: 'enviada',
      fechaPostulacion: new Date().toISOString(),
    })

    const onRetirado = vi.fn()

    renderRoute(
      <RetirarPostulacionButton
        postulacionId="post-1"
        estado="enviada"
        onRetiradoExitoso={onRetirado}
      />,
      { mswHandlers: appBackend.handlers },
    )

    await screen.getByRole('button', { name: 'Retirar postulación' }).click()
    await expect.element(screen.getByText('¿Retirar esta postulación?')).toBeVisible()

    await screen.getByRole('button', { name: 'Sí, retirar' }).click()
    expect(onRetirado).toHaveBeenCalledOnce()
  })

  it('hides button when application is already accepted or rejected', () => {
    const { container } = renderRoute(
      <RetirarPostulacionButton postulacionId="post-1" estado="aceptada" />,
    )
    expect(container.firstChild).toBeNull()
  })
})
