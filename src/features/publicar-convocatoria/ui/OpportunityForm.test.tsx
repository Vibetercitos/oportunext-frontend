import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createOpportunityBackend, daysFromToday, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import { configureApi } from '@/shared/api'
import { OpportunityForm } from './OpportunityForm'

let backend: OpportunityBackend

beforeEach(() => {
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: () => {} })
})

/** Form with simple slots: the location slot fills a complete location in Wanchaq. */
async function renderForm() {
  const onSaved = vi.fn()
  await render(
    <OpportunityForm
      opportunity={null}
      organizationName="Techo Perú"
      onSaved={onSaved}
      renderImages={() => <p>Imágenes</p>}
      renderLocation={({ onChange, errors }) => (
        <div>
          <button
            type="button"
            onClick={() =>
              onChange({ districtCode: '080108', address: 'Av. Tullumayo 123', lat: -13.5208, lng: -71.9734 })
            }
          >
            Elegir Wanchaq
          </button>
          {errors.coordinates && <p>{errors.coordinates}</p>}
        </div>
      )}
    />,
  )
  return { onSaved }
}

async function fillEssentials() {
  await page.getByLabelText('Título *').fill('Apoyo escolar en Wanchaq')
  await page.getByLabelText('Descripción *').fill('Reforzamiento de matemática para primaria.')
  await page.getByRole('button', { name: 'Educación' }).click()
  await page.getByRole('button', { name: 'Paciencia' }).click()
  await page.getByLabelText('Requisitos *').fill('Mayor de 18 años.')
  await page.getByLabelText('Horario *').fill('Sábados de 9:00 a 12:00')
  await page.getByRole('button', { name: 'Fines de semana' }).click()
  await page.getByLabelText('Cupos *').fill('10')
  await page.getByLabelText('Inicio *').fill(daysFromToday(10))
  await page.getByLabelText('Cierre *').fill(daysFromToday(40))
}

describe('Publicar convocatoria', () => {
  it('Publicación exitosa: presencial en Wanchaq', async () => {
    const { onSaved } = await renderForm()
    await fillEssentials()
    await page.getByRole('button', { name: 'Elegir Wanchaq' }).click()

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()

    await vi.waitFor(() => expect(onSaved).toHaveBeenLastCalledWith(expect.anything(), 'published'))
    const [opportunity] = backend.all()
    expect(opportunity).toMatchObject({
      status: 'published',
      title: 'Apoyo escolar en Wanchaq',
      category: 'education',
      skills: ['Paciencia'],
      timeSlots: ['weekends'],
      modality: 'in_person',
      slots: 10,
      location: { districtCode: '080108', district: 'Wanchaq', lat: -13.5208 },
    })
  })

  it('Guardar un borrador: solo con el título', async () => {
    const { onSaved } = await renderForm()
    await page.getByLabelText('Título *').fill('Jornada de limpieza del río')

    await page.getByRole('button', { name: 'Guardar borrador' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Borrador guardado.')
    expect(onSaved).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'draft' }), 'draft')
    expect(backend.all().map((o) => [o.title, o.status])).toEqual([['Jornada de limpieza del río', 'draft']])
  })

  it('un borrador necesita al menos el título', async () => {
    await renderForm()
    await page.getByRole('button', { name: 'Guardar borrador' }).click()

    await expect.element(page.getByText('Escribe el título.')).toBeVisible()
    expect(backend.all()).toEqual([])
  })

  it('Datos obligatorios incompletos: señala cada dato que falta y no publica', async () => {
    await renderForm()
    await page.getByLabelText('Título *').fill('Solo título')

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()

    await expect.element(page.getByRole('alert')).toHaveTextContent('Revisa los datos marcados.')
    await expect.element(page.getByLabelText('Descripción *')).toHaveAttribute('aria-invalid', 'true')
    await expect.element(page.getByLabelText('Horario *')).toHaveAttribute('aria-invalid', 'true')
    await expect.element(page.getByLabelText('Cierre *')).toHaveAttribute('aria-invalid', 'true')
    await expect.element(page.getByText('Ubica el marcador en el mapa.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Fines de semana' })).toHaveAttribute('aria-pressed', 'false')
    expect(page.getByText('Completa este dato para publicar.').elements().length).toBeGreaterThanOrEqual(9)
    expect(page.getByText('Completa este dato para publicar.').elements().length).toBeGreaterThanOrEqual(8)
    expect(backend.all().map((o) => o.status)).toEqual(['draft'])
  })

  it('Fechas inválidas: el cierre antes del inicio se señala en la fecha de cierre', async () => {
    await renderForm()
    await fillEssentials()
    await page.getByLabelText('Inicio *').fill(daysFromToday(30))
    await page.getByLabelText('Cierre *').fill(daysFromToday(20))
    await page.getByRole('button', { name: 'Elegir Wanchaq' }).click()

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()

    await expect
      .element(page.getByText('La fecha de cierre debe ser igual o posterior a la de inicio.'))
      .toBeVisible()
    await expect.element(page.getByLabelText('Cierre *')).toHaveAttribute('aria-invalid', 'true')
    expect(backend.all().map((o) => o.status)).toEqual(['draft'])
  })

  it('Convocatoria virtual: no pide ubicación y se publica sin ella', async () => {
    const { onSaved } = await renderForm()
    await expect.element(page.getByRole('heading', { name: 'Ubicación' })).toBeVisible()

    await fillEssentials()
    await page.getByRole('radio', { name: 'Virtual' }).click()
    await expect.element(page.getByRole('heading', { name: 'Ubicación' })).not.toBeInTheDocument()

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()
    await vi.waitFor(() => expect(onSaved).toHaveBeenLastCalledWith(expect.anything(), 'published'))
    expect(backend.all()[0]).toMatchObject({ modality: 'remote', location: null })
  })

  it('la vista previa refleja el título, la categoría y la modalidad', async () => {
    await renderForm()
    await page.getByLabelText('Título *').fill('Brigada de limpieza')
    await page.getByRole('button', { name: 'Ambiente' }).click()
    await page.getByRole('radio', { name: 'Híbrida' }).click()

    const preview = page.getByRole('article', { name: 'Vista previa' })
    await expect.element(preview.getByRole('heading', { name: 'Brigada de limpieza' })).toBeVisible()
    await expect.element(preview.getByText('Ambiente')).toBeVisible()
    await expect.element(preview.getByText('híbrida')).toBeVisible()
  })
})
