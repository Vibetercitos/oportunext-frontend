import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { renderRoute } from '@test/support/render-route'
import type { PostulantePerfilView } from '../model/postulacion'
import { RevisarPostulanteModal } from './RevisarPostulanteModal'

const fakePostulante: PostulantePerfilView = {
  id: 'profile-1',
  voluntarioId: 'vol-1',
  postulacionId: 'post-1',
  estado: 'enviada',
  fechaPostulacion: '2026-10-11T12:00:00.000Z',
  firstName: 'Juan',
  lastName: 'Pérez',
  email: 'juan@test.com',
  documentType: 'DNI',
  documentNumber: '87654321',
  department: 'Cusco',
  province: 'Cusco',
  district: 'Santiago',
  skills: [{ label: 'Lectura en voz alta', source: 'catalog' }],
  interests: ['educacion'],
  experience: '2 años',
  bio: 'Hola',
  availability: 'flexible',
  cvUrl: 'https://cdn.test/cv-juan.pdf',
  hasCv: true,
}

describe('entities/postulacion - RevisarPostulanteModal', () => {
  it('displays applicant profile details and CV viewer', async () => {
    const onClose = vi.fn()

    await renderRoute(
      <RevisarPostulanteModal postulante={fakePostulante} open={true} onClose={onClose} />,
      { path: '/' },
    )

    await expect.element(page.getByText('Juan Pérez')).toBeVisible()
    await expect.element(page.getByText('juan@test.com')).toBeVisible()
    await expect.element(page.getByText('Lectura en voz alta')).toBeVisible()
    await expect.element(page.getByText('Descargar CV (PDF)')).toBeVisible()
  })
})
