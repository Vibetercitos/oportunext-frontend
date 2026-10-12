import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createProfileBackend, type ProfileBackend } from '@test/msw/profile-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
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
})

async function openProfile() {
  await renderRoute(<PerfilPage />, { path: '/perfil' })
  // Wait for the initial GET /perfil to resolve and the form to render.
  await expect.element(page.getByLabelText('Nombres')).toBeInTheDocument()
}

describe('Mi perfil', () => {
  it('Guardar el perfil: confirma el guardado y refleja los nuevos datos', async () => {
    await openProfile()

    await page.getByLabelText('Nombres').fill('Ana')
    await page.getByLabelText('Apellidos').fill('Torres')
    await page.getByLabelText('Número de documento').fill('12345678')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().firstName).toBe('Ana')
  })

  it('Mínimos obligatorios: el navegador bloquea el envío antes de llamar a la API', async () => {
    await openProfile()

    await page.getByLabelText('Nombres').fill('')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    expect(backend.requestsTo('/perfil').filter((r) => r.method === 'PUT')).toHaveLength(0)
  })

  it('Editar un dato guardado: el nuevo valor se guarda y refleja', async () => {
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openProfile()

    const lastName = page.getByLabelText('Apellidos')
    await lastName.fill('Quispe')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().lastName).toBe('Quispe')
  })

  it('Subir o reemplazar el CV: lo sube y lo muestra como vigente', async () => {
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openProfile()
    const pdf = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })

    await expect.element(page.getByRole('heading', { name: 'Sube tu CV' })).toBeVisible()
    await page.getByLabelText('Subir CV').upload(pdf)

    await expect.element(page.getByRole('status')).toHaveTextContent('CV actualizado')
    await expect.element(page.getByRole('heading', { name: 'CV vigente cargado' })).toBeVisible()
    expect(backend.currentProfile().hasCv).toBe(true)
  })

  it('Archivo no soportado: lo rechaza antes de subirlo y explica por qué', async () => {
    await openProfile()
    const notPdf = new File(['hola'], 'cv.txt', { type: 'text/plain' })

    await page.getByLabelText('Subir CV').upload(notPdf)

    await expect.element(page.getByRole('alert')).toHaveTextContent('El CV debe ser un archivo PDF.')
    expect(backend.currentProfile().hasCv).toBe(false)
  })

  it('Subir foto de perfil: la sube, la refleja en la foto y en la vista previa', async () => {
    backend.setProfile({
      firstName: 'Ana',
      lastName: 'Torres',
      documentType: 'dni',
      documentNumber: '12345678',
      birthDate: '2000-01-01',
      department: 'Lima',
      province: 'Lima',
      district: 'Miraflores',
      skills: [{ label: 'Tutoría', source: 'catalog' }],
      interests: ['educacion'],
      experience: 'Apoyo comunitario',
      bio: 'Voluntaria activa',
      availability: 'weekends',
    })
    await openProfile()
    await expect.element(page.getByText('Perfil incompleto')).toBeVisible()
    const photo = new File(['img'], 'foto.png', { type: 'image/png' })

    await page.getByLabelText('Cambiar foto de perfil').upload(photo)

    await expect.element(page.getByText('Perfil completo')).toBeVisible()
    expect(backend.currentProfile().isComplete).toBe(true)
    expect(backend.currentProfile().profilePhotoUrl).toBeTruthy()
  })

  it('Cambiar banner: lo sube y lo refleja', async () => {
    await openProfile()
    const banner = new File(['img'], 'banner.png', { type: 'image/png' })

    await page.getByLabelText('Cambiar banner').upload(banner)

    await expect.element(page.getByRole('img', { name: 'Banner de tu perfil' })).toBeVisible()
    expect(backend.currentProfile().bannerPhotoUrl).toBeTruthy()
  })

  it('Agregar foto a la galería: la sube y la agrega', async () => {
    await openProfile()
    const photo = new File(['img'], 'foto.png', { type: 'image/png' })

    await page.getByLabelText('Agregar foto a la galería').upload(photo)

    await expect.element(page.getByRole('img', { name: 'Foto de la galería' })).toBeVisible()
    expect(backend.currentProfile().galleryPhotoUrls).toHaveLength(1)
  })

  it('Galería: archivo no soportado, lo rechaza antes de subirlo', async () => {
    await openProfile()
    const notImage = new File(['hola'], 'foto.txt', { type: 'text/plain' })

    await page.getByLabelText('Agregar foto a la galería').upload(notImage)

    await expect.element(page.getByRole('alert')).toHaveTextContent('La imagen debe ser JPG, PNG o WebP.')
    expect(backend.currentProfile().galleryPhotoUrls).toHaveLength(0)
  })

  it('Perfil incompleto: muestra qué falta', async () => {
    await openProfile()

    await expect.element(page.getByText('Perfil incompleto')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'nombres', exact: true })).toBeVisible()
  })
})
