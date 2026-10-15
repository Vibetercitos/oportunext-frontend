import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { configureApi } from '@/shared/api'
import { API_URL } from '@/shared/config'
import { ApplyButton } from './ApplyButton'

beforeEach(() => {
  configureApi({ getAccessToken: () => 'token', refreshSession: async () => false, onSessionExpired: () => {} })
})

describe('Postular', () => {
  it('pide confirmación y envía una sola postulación', async () => {
    let requests = 0
    worker.use(http.post(`${API_URL}/opportunities/opp-1/applications`, () => {
      requests += 1
      return HttpResponse.json({ id: 'app-1', opportunityId: 'opp-1', status: 'submitted', createdAt: new Date().toISOString() }, { status: 201 })
    }))
    await renderRoute(<ApplyButton opportunityId="opp-1" profileComplete alreadyApplied={false} />, { path: '/opportunities/opp-1' })
    await page.getByRole('button', { name: 'Postular' }).click()
    expect(requests).toBe(0)
    await page.getByRole('button', { name: 'Confirmar' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Ya postulaste')
    expect(requests).toBe(1)
  })

  it('envía a completar el perfil sin llamar a la API', async () => {
    await renderRoute(<ApplyButton opportunityId="opp-1" profileComplete={false} alreadyApplied={false} />, { path: '/opportunities/opp-1' })
    await expect.element(page.getByRole('link', { name: 'Ir a mi perfil' })).toHaveAttribute('href', '/profile')
    await expect.element(page.getByRole('button', { name: 'Postular' })).not.toBeInTheDocument()
  })

  it('no permite postular de nuevo cuando ya existe una postulación', async () => {
    await renderRoute(<ApplyButton opportunityId="opp-1" profileComplete alreadyApplied />, { path: '/opportunities/opp-1' })
    await expect.element(page.getByRole('status')).toHaveTextContent('Ya postulaste')
    await expect.element(page.getByRole('button', { name: 'Postular' })).not.toBeInTheDocument()
  })
})
