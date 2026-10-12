import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from './Button'

// Smoke test: proves component tests run in a real browser (task 1.1).
describe('Button', () => {
  it('responde al clic en Chromium', async () => {
    const onClick = vi.fn()
    await render(<Button onClick={onClick}>Ingresar</Button>)

    await page.getByRole('button', { name: 'Ingresar' }).click()

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('se deshabilita y muestra el texto de carga mientras envía', async () => {
    await render(<Button loading>Ingresar</Button>)

    await expect.element(page.getByRole('button', { name: 'Enviando…' })).toBeDisabled()
  })
})
