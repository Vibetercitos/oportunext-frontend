import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { MapView } from './MapView'

const WANCHAQ = { lat: -13.521389, lng: -71.966667 }

describe('MapView', () => {
  it('muestra la atribución de OpenStreetMap', async () => {
    await render(<MapView label="Mapa de la convocatoria" center={WANCHAQ} />)

    const map = page.getByRole('region', { name: 'Mapa de la convocatoria' })
    await expect.element(map).toBeVisible()
    await expect.element(map.getByRole('link', { name: 'OpenStreetMap' })).toBeVisible()
  })

  it('un clic en el mapa coloca el marcador y avisa la nueva posición', async () => {
    const onMarkerChange = vi.fn()
    await render(
      <MapView label="Mapa" center={WANCHAQ} editable onMarkerChange={onMarkerChange} />,
    )

    await page.getByRole('region', { name: 'Mapa' }).click({ position: { x: 60, y: 60 } })

    await vi.waitFor(() => expect(onMarkerChange).toHaveBeenCalledTimes(1))
    const [position] = onMarkerChange.mock.calls[0]
    expect(position.lat).toBeGreaterThan(WANCHAQ.lat)
    expect(position.lng).toBeLessThan(WANCHAQ.lng)
  })

  it('en modo lectura el marcador no se mueve con un clic', async () => {
    const onMarkerChange = vi.fn()
    await render(
      <MapView label="Mapa" center={WANCHAQ} marker={WANCHAQ} onMarkerChange={onMarkerChange} />,
    )

    await expect.element(page.getByRole('button', { name: 'Ubicación de la convocatoria' })).toBeVisible()
    await page.getByRole('region', { name: 'Mapa' }).click({ position: { x: 60, y: 60 } })
    expect(onMarkerChange).not.toHaveBeenCalled()
  })

  it('elegir uno de varios marcadores avisa cuál fue', async () => {
    const onPointSelect = vi.fn()
    await render(
      <MapView
        label="Resultados"
        center={WANCHAQ}
        fitToPoints
        points={[
          { id: 'a', position: WANCHAQ, label: '1. Apoyo escolar', number: 1 },
          { id: 'b', position: { lat: -13.516667, lng: -71.978333 }, label: '2. Huerto', number: 2 },
        ]}
        circle={{ center: WANCHAQ, radiusKm: 5 }}
        onPointSelect={onPointSelect}
      />,
    )

    await page.getByRole('button', { name: '2. Huerto' }).click()
    expect(onPointSelect).toHaveBeenCalledWith('b')
  })
})
