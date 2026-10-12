import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { isEditable, type OpportunityStatus } from '../model/opportunity'
import { OpportunityStatusBadge } from './OpportunityStatusBadge'

describe('Estado de una convocatoria de la API', () => {
  it.each<[OpportunityStatus, string, boolean]>([
    ['draft', 'Borrador', true],
    ['published', 'Publicada', true],
    ['closed', 'Cerrada', false],
    ['removed', 'Dada de baja', false],
  ])('estado %s: "%s", editable %s', async (status, label, editable) => {
    await render(<OpportunityStatusBadge status={status} />)
    await expect.element(page.getByText(label)).toBeVisible()
    expect(isEditable(status)).toBe(editable)
  })
})
