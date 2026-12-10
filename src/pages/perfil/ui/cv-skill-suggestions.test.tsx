import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createProfileBackend, type ProfileBackend } from '@test/msw/profile-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { makePdf } from '../lib/cv-skills/testing/make-pdf'
import { PerfilPage } from './PerfilPage'

let backend: ProfileBackend

beforeEach(() => {
  backend = createProfileBackend()
  worker.use(...backend.handlers)
  configureApi({
    getAccessToken: () => 'access-token',
    refreshSession: async () => false,
    onSessionExpired: endSession,
  })
  startSession({
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: { id: 'volunteer-1', email: 'ana@correo.com', role: 'volunteer', organization: null },
  })
  backend.setProfile({
    firstName: 'Ana',
    lastName: 'Torres',
    documentType: 'dni',
    documentNumber: '12345678',
    skills: [{ label: 'Fotografía', source: 'catalog' }],
  })
})

const CV = makePdf([
  'Ana Torres - Estudiante de Ingenieria de Sistemas',
  'Experiencia: programadora Python y JavaScript.',
  'Voluntaria: clases de reforzamiento para escolares.',
  'Fotografia de eventos universitarios.',
])

async function openEditForm() {
  await renderRoute(<PerfilPage />, { path: '/perfil' })
  await page.getByRole('button', { name: 'Editar perfil' }).click()
  await expect.element(page.getByLabelText('Nombres')).toBeInTheDocument()
}

const suggestions = () => page.getByRole('region', { name: 'Habilidades sugeridas' })

describe('Mi perfil: habilidades sugeridas desde el CV', () => {
  it('CV con habilidades reconocibles: las sugiere con su evidencia y se guardan al agregarlas', async () => {
    await openEditForm()

    await page.getByLabelText('Elegir CV para sugerir habilidades').upload(CV)

    await expect.element(suggestions().getByText('Te sugerimos estas habilidades')).toBeVisible()
    await expect.element(suggestions().getByRole('button', { name: /Programación/ })).toHaveTextContent(/En tu CV: «.*(Python|JavaScript|programadora).*»/)
    await expect.element(suggestions().getByRole('button', { name: /Tutoría/ })).toBeVisible()
    // Already in the profile: not suggested again.
    await expect.element(suggestions().getByRole('button', { name: /Fotografía/ })).not.toBeInTheDocument()

    await suggestions().getByRole('button', { name: /Programación/ }).click()
    await expect.element(page.getByRole('button', { name: 'Quitar Programación' })).toBeVisible()

    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect.element(page.getByText('Perfil guardado')).toBeVisible()
    expect(backend.currentProfile().skills).toContainEqual({ label: 'Programación', source: 'catalog' })
  })

  it('Agregar todas: suma todas las sugerencias pendientes', async () => {
    await openEditForm()

    await page.getByLabelText('Elegir CV para sugerir habilidades').upload(CV)
    await suggestions().getByRole('button', { name: 'Agregar todas' }).click()

    await expect.element(page.getByRole('button', { name: 'Quitar Programación' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Quitar Tutoría' })).toBeVisible()
    await expect.element(suggestions().getByRole('status')).toHaveTextContent('agregaste todas las sugerencias')
  })

  it('El CV no se sube al backend', async () => {
    await openEditForm()

    await page.getByLabelText('Elegir CV para sugerir habilidades').upload(CV)
    await expect.element(suggestions()).toBeVisible()

    expect(backend.requestsTo('/perfil/cv/upload-url')).toHaveLength(0)
    expect(backend.requestsTo('/perfil/cv/confirmar')).toHaveLength(0)
  })

  it('PDF sin texto: explica que no pudo leerlo', async () => {
    await openEditForm()

    await page.getByLabelText('Elegir CV para sugerir habilidades').upload(makePdf([]))

    await expect.element(page.getByRole('alert')).toHaveTextContent('No pudimos leer texto en tu CV')
  })

  it('Archivo que no es PDF: lo rechaza sin procesarlo', async () => {
    await openEditForm()

    await page.getByLabelText('Elegir CV para sugerir habilidades').upload(new File(['hola'], 'cv.txt', { type: 'text/plain' }))

    await expect.element(page.getByRole('alert')).toHaveTextContent('El CV debe ser un archivo PDF.')
  })
})
