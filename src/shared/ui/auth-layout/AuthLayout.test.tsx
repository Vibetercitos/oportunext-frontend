import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { AuthLayout } from './AuthLayout'

describe('AuthLayout', () => {
  it('muestra el título y el contenido, y oculta el panel decorativo a los lectores de pantalla', async () => {
    await page.viewport(1440, 900)
    await render(
      <AuthLayout title="Inicia sesión" description="Qué bueno verte de nuevo.">
        <p>Formulario</p>
      </AuthLayout>,
    )

    await expect.element(page.getByRole('heading', { level: 1, name: 'Inicia sesión' })).toBeVisible()
    await expect.element(page.getByText('Formulario')).toBeVisible()
    await expect.element(page.getByTestId('auth-brand-panel')).toBeVisible()
    await expect.element(page.getByTestId('auth-brand-panel')).toHaveAttribute('aria-hidden', 'true')
  })

  it('en móvil muestra solo el formulario', async () => {
    await page.viewport(390, 844)
    await render(
      <AuthLayout title="Inicia sesión">
        <p>Formulario</p>
      </AuthLayout>,
    )

    await expect.element(page.getByTestId('auth-brand-panel')).not.toBeVisible()
    await expect.element(page.getByText('Formulario')).toBeVisible()
  })
})
