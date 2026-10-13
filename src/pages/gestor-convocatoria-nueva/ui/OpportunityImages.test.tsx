import { useState } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createOpportunityBackend, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import type { Opportunity } from '@/entities/convocatoria'
import { configureApi } from '@/shared/api'
import { OpportunityImages } from './OpportunityImages'

let backend: OpportunityBackend

beforeEach(() => {
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: () => {} })
})

function Harness({ initial = null }: { initial?: Opportunity | null }) {
  const [opportunity, setOpportunity] = useState(initial)
  return (
    <OpportunityImages
      opportunity={opportunity}
      ensureDraft={async () => opportunity ?? backend.seed({ title: 'Borrador' })}
      onChange={setOpportunity}
      gradientClass="bg-cat-educacion"
    />
  )
}

const png = (name = 'portada.png', bytes = 1024) => new File([new Uint8Array(bytes)], name, { type: 'image/png' })

describe('Imágenes de la convocatoria', () => {
  it('Agregar la imagen principal: crea el borrador, la sube a Cloudinary y la muestra', async () => {
    await render(<Harness />)

    await page.getByLabelText('Elegir imagen principal').upload(png())

    await expect.element(page.getByRole('img', { name: 'Imagen principal' })).toBeVisible()
    const [opportunity] = backend.all()
    expect(opportunity.coverImage?.url).toMatch(
      new RegExp(`^https://res\\.cloudinary\\.com/test-cloud/image/upload/oportunext/opportunities/${opportunity.id}/`),
    )
    expect(backend.state.uploads).toEqual([{ publicId: expect.any(String), fileName: 'portada.png' }])

    await page.getByRole('button', { name: 'Quitar' }).click()
    await expect.element(page.getByRole('img', { name: 'Imagen principal' })).not.toBeInTheDocument()
    expect(backend.all()[0].coverImage).toBeNull()
  })

  it('Imagen no permitida: otro formato o más de 5 MB no se suben', async () => {
    await render(<Harness />)

    await page.getByLabelText('Elegir imagen principal').upload(new File(['gif'], 'animada.gif', { type: 'image/gif' }))
    await expect.element(page.getByRole('alert')).toHaveTextContent('Usa una imagen JPG, PNG o WebP de hasta 5 MB.')

    await page.getByLabelText('Añadir imagen a la galería').upload(png('grande.png', 5 * 1024 * 1024 + 1))
    await expect.element(page.getByRole('alert')).toBeVisible()

    expect(backend.state.uploads).toEqual([])
    expect(backend.all()).toEqual([])
  })

  it('Galería llena: con 6 imágenes no ofrece agregar otra', async () => {
    const gallery = Array.from({ length: 5 }, (_, i) => ({ id: `g${i}`, url: `https://res.cloudinary.com/test-cloud/image/upload/g${i}` }))
    const opportunity = backend.seed({ title: 'Con galería', gallery })
    await render(<Harness initial={opportunity} />)

    await page.getByLabelText('Añadir imagen a la galería').upload(png('sexta.png'))

    await expect.element(page.getByRole('img', { name: 'Imagen 6 de la galería' })).toBeVisible()
    await expect.element(page.getByText('La galería ya tiene las 6 imágenes permitidas.')).toBeVisible()
    await expect.element(page.getByLabelText('Añadir imagen a la galería')).not.toBeInTheDocument()
  })
})
