import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { fakeOpportunity } from '@test/msw/search-backend'
import { renderRoute } from '@test/support/render-route'
import { OpportunityCard } from './OpportunityCard'

describe('OpportunityCard', () => {
  it('muestra categoría, organización, cuándo y el lugar o la distancia', async () => {
    const opportunity = fakeOpportunity({ title: 'Huerto comunitario', category: 'environment', timeSlots: ['weekends'] })
    await renderRoute(
      <>
        <OpportunityCard opportunity={opportunity} variant="featured" />
        <OpportunityCard opportunity={{ ...opportunity, id: 'b', title: 'Cerca', distanceKm: 3.2 }} />
      </>,
      { path: '/' },
    )

    const card = page.getByRole('article', { name: 'Huerto comunitario' })
    await expect.element(card.getByText('Ambiente')).toBeVisible()
    await expect.element(card.getByText('Techo Perú · Presencial · Fines de semana')).toBeVisible()
    await expect.element(card.getByText('Wanchaq, Cusco')).toBeVisible()
    await expect
      .element(card.getByRole('link', { name: 'Ver Huerto comunitario' }))
      .toHaveAttribute('href', `/opportunities/${opportunity.id}`)
    await expect.element(page.getByRole('article', { name: 'Cerca' }).getByText('a 3.2 km de ti')).toBeVisible()
  })

  it('muestra institución y tipo para una oportunidad externa sin organización', async () => {
    const opportunity = fakeOpportunity({ origin: 'external', type: 'scholarship', organization: null, institutionName: 'PRONABEC', destinationCountry: 'Perú', point: null, place: null })
    await renderRoute(<OpportunityCard opportunity={opportunity} />, { path: '/' })
    const card = page.getByRole('article', { name: opportunity.title })
    await expect.element(card.getByText('Beca')).toBeVisible()
    await expect.element(card.getByText('PRONABEC')).toBeVisible()
    await expect.element(card.getByText('Perú')).toBeVisible()
  })

  it('sin imagen muestra una cabecera ilustrada con su tipo; con imagen, la imagen', async () => {
    const withoutImage = fakeOpportunity({ id: 'a', title: 'Beca DAAD', origin: 'external', type: 'research', category: null, coverImage: null })
    const withImage = fakeOpportunity({ id: 'b', title: 'Con foto', coverImage: { url: 'https://cdn.example/foto.jpg' } as never })
    await renderRoute(
      <>
        <OpportunityCard opportunity={withoutImage} />
        <OpportunityCard opportunity={withImage} />
      </>,
      { path: '/' },
    )
    const plain = page.getByRole('article', { name: 'Beca DAAD' })
    await expect.element(plain.getByTestId('opportunity-cover-illustration')).toBeVisible()
    await expect.element(plain.getByText('Investigación')).toBeVisible()
    const photo = page.getByRole('article', { name: 'Con foto' })
    await expect.element(photo.getByTestId('opportunity-cover-illustration')).not.toBeInTheDocument()
    expect(photo.element().querySelector('img')?.getAttribute('src')).toBe('https://cdn.example/foto.jpg')
  })
})
