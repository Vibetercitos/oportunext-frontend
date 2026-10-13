import { useState } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createOpportunityBackend, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import type { OpportunityLocationInput } from '@/entities/convocatoria'
import { configureApi } from '@/shared/api'
import { LocationPicker } from './LocationPicker'

let backend: OpportunityBackend
let current: OpportunityLocationInput | null

beforeEach(() => {
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: () => {} })
  current = null
})

function Harness() {
  const [value, setValue] = useState<OpportunityLocationInput | null>(null)
  const [place, setPlace] = useState<string | null>(null)
  return (
    <>
      <LocationPicker
        value={value}
        onChange={(next) => {
          current = next
          setValue(next)
        }}
        onPlaceChange={setPlace}
      />
      <p>Lugar: {place ?? 'ninguno'}</p>
    </>
  )
}

async function chooseWanchaq() {
  await page.getByLabelText('Departamento *').selectOptions('Cusco')
  await page.getByLabelText('Provincia *').selectOptions('Cusco')
  await page.getByLabelText('Distrito *').selectOptions('Wanchaq')
}

describe('Ubicar convocatoria', () => {
  it('Confirmar ubicación geocodificada: ubica la dirección y deja mover el marcador', async () => {
    await render(<Harness />)
    await expect.element(page.getByText('Elige el distrito para ver el mapa.')).toBeVisible()

    await chooseWanchaq()
    await expect.element(page.getByText('Lugar: Wanchaq · Cusco')).toBeVisible()
    await page.getByLabelText('Dirección *').fill('Av. Tullumayo 123')
    await page.getByRole('button', { name: 'Ubicar' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Ubicamos la dirección')
    await expect.element(page.getByRole('button', { name: 'Ubicación de la convocatoria' })).toBeVisible()
    expect(backend.state.geocodeRequests).toEqual([{ address: 'Av. Tullumayo 123', districtCode: '080108' }])
    expect(current).toEqual({ districtCode: '080108', address: 'Av. Tullumayo 123', lat: -13.5208, lng: -71.9734 })

    // Up and to the right of the marker, away from the zoom buttons.
    await page.getByRole('region', { name: 'Mapa de la ubicación' }).click({ position: { x: 250, y: 60 } })
    await expect.poll(() => current?.lat).toBeGreaterThan(-13.5208)
    expect(current?.lng).toBeGreaterThan(-71.9734)
  })

  it('Dirección no encontrada: avisa y el gestor coloca el marcador en el mapa del distrito', async () => {
    backend.state.geocodeResult = null
    await render(<Harness />)
    await chooseWanchaq()
    await page.getByLabelText('Dirección *').fill('Calle que no existe')

    await page.getByRole('button', { name: 'Ubicar' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('No encontramos esa dirección')
    await expect.element(page.getByRole('region', { name: 'Mapa de la ubicación' })).toBeVisible()
    expect(current?.lat).toBeNull()

    await page.getByRole('region', { name: 'Mapa de la ubicación' }).click({ position: { x: 120, y: 120 } })
    await expect.element(page.getByRole('button', { name: 'Ubicación de la convocatoria' })).toBeVisible()
    expect(current?.lat).toEqual(expect.any(Number))
  })

  it('"Ubicar" espera el distrito y la dirección, y cambiar de distrito borra las coordenadas', async () => {
    await render(<Harness />)
    await expect.element(page.getByRole('button', { name: 'Ubicar' })).toBeDisabled()

    await chooseWanchaq()
    await page.getByLabelText('Dirección *').fill('Av. Tullumayo 123')
    await page.getByRole('button', { name: 'Ubicar' }).click()
    await expect.element(page.getByRole('status')).toBeVisible()

    await page.getByLabelText('Distrito *').selectOptions('Cusco')
    expect(current).toMatchObject({ districtCode: '080101', lat: null, lng: null })
  })
})
