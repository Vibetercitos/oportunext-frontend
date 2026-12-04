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

  it('muestra el tipo, la institución y el destino de una oportunidad externa', async () => {
    const beca = fakeOpportunity({
      origin: 'external',
      type: 'scholarship',
      title: 'Maestría Erasmus Mundus',
      organization: null,
      institutionName: 'Erasmus Mundus (Unión Europea)',
      destinationCountry: 'Unión Europea',
      category: null,
      modality: null,
      timeSlots: [],
    })
    await renderRoute(<OpportunityCard opportunity={beca} />, { path: '/' })

    const card = page.getByRole('article', { name: 'Maestría Erasmus Mundus' })
    await expect.element(card.getByText('Beca', { exact: true })).toBeVisible()
    await expect.element(card.getByText('Erasmus Mundus (Unión Europea)')).toBeVisible()
    await expect.element(card.getByText('Unión Europea', { exact: true })).toBeVisible()
  })
})
