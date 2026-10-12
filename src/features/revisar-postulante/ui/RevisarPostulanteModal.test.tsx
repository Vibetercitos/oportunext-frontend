import { render, screen } from '@vitest/browser/react'
import { describe, expect, it, vi } from 'vitest'
import type { PostulantePerfilView } from '@/entities/postulacion'
import { renderRoute } from '../../../../test/support/render-route'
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

describe('features/revisar-postulante', () => {
  it('displays applicant profile details and CV viewer', async () => {
    const onClose = vi.fn()

    renderRoute(
      <RevisarPostulanteModal postulante={fakePostulante} open={true} onClose={onClose} />,
    )

    await expect.element(screen.getByText('Juan Pérez')).toBeVisible()
    await expect.element(screen.getByText('juan@test.com')).toBeVisible()
    await expect.element(screen.getByText('Lectura en voz alta')).toBeVisible()
    await expect.element(screen.getByText('Descargar CV (PDF)')).toBeVisible()
  })

  it('handles empty CV gracefully', async () => {
    const noCvPostulante = { ...fakePostulante, hasCv: false, cvUrl: undefined }

    renderRoute(
      <RevisarPostulanteModal postulante={noCvPostulante} open={true} onClose={() => {}} />,
    )

    await expect.element(screen.getByText('El voluntario no ha adjuntado un CV en PDF.')).toBeVisible()
  })
})
