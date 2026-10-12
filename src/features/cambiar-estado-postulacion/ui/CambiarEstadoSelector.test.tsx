import { render, screen } from '@vitest/browser/react'
import { describe, expect, it, vi } from 'vitest'
import { createApplicationsBackend } from '../../../../test/msw/applications-backend'
import { renderRoute } from '../../../../test/support/render-route'
import { CambiarEstadoSelector } from './CambiarEstadoSelector'

describe('features/cambiar-estado-postulacion', () => {
  it('allows gestor to accept an application', async () => {
    const appBackend = createApplicationsBackend()
    const onCambiado = vi.fn()

    renderRoute(
      <CambiarEstadoSelector
        postulacionId="post-1"
        estadoActual="enviada"
        onEstadoCambiado={onCambiado}
      />,
      { mswHandlers: appBackend.handlers },
    )

    await screen.getByRole('button', { name: 'Aceptar' }).click()
    expect(onCambiado).toHaveBeenCalledWith('aceptada')
  })

  it('allows gestor to mark in review', async () => {
    const appBackend = createApplicationsBackend()
    const onCambiado = vi.fn()

    renderRoute(
      <CambiarEstadoSelector
        postulacionId="post-1"
        estadoActual="enviada"
        onEstadoCambiado={onCambiado}
      />,
      { mswHandlers: appBackend.handlers },
    )

    await screen.getByRole('button', { name: 'Marcar en revisión' }).click()
    expect(onCambiado).toHaveBeenCalledWith('en_revision')
  })
})
