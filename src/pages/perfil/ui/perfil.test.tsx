import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createProfileBackend, type ProfileBackend } from '@test/msw/profile-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { API_URL } from '@/shared/config'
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
  await expect.element(page.getByRole('button', { name: 'Editar perfil' })).toBeVisible()
}

async function openEditForm() {
  await openProfile()
  await page.getByRole('button', { name: 'Editar perfil' }).click()
  await expect.element(page.getByLabelText('Nombres')).toBeInTheDocument()
}

describe('Mi perfil: vista de lectura', () => {
  it('Al entrar se ve el perfil como lo ve una organización, con botón para editar', async () => {
    backend.setProfile({
      firstName: 'Ana',
      lastName: 'Torres',
      documentType: 'dni',
      documentNumber: '12345678',
      department: 'Lima',
      province: 'Lima',
      district: 'Miraflores',
      bio: 'Voluntaria activa',
    })
    await openProfile()

    await expect.element(page.getByRole('heading', { name: 'Ana Torres' })).toBeVisible()
    await expect.element(page.getByText('Sobre Ana')).toBeVisible()
    await expect.element(page.getByText('Voluntaria activa')).toBeVisible()
    expect(backend.requestsTo('/perfil').filter((r) => r.method === 'PUT')).toHaveLength(0)
  })

  it('Editar perfil: abre el formulario', async () => {
    await openProfile()

    await page.getByRole('button', { name: 'Editar perfil' }).click()

    await expect.element(page.getByRole('heading', { name: 'Editar mi perfil' })).toBeVisible()
    await expect.element(page.getByLabelText('Nombres')).toBeInTheDocument()
  })
})

describe('Mi perfil: edición', () => {
  it('Guardar el perfil: confirma el guardado y refleja los nuevos datos', async () => {
    await openEditForm()

    await page.getByLabelText('Nombres').fill('Ana')
    await page.getByLabelText('Apellidos').fill('Torres')
    await page.getByLabelText('Número de documento').fill('12345678')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().firstName).toBe('Ana')
  })

  it('Mínimos obligatorios: el navegador bloquea el envío antes de llamar a la API', async () => {
    await openEditForm()

    await page.getByLabelText('Nombres').fill('')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    expect(backend.requestsTo('/perfil').filter((r) => r.method === 'PUT')).toHaveLength(0)
  })

  it('Editar un dato guardado: el nuevo valor se guarda y refleja', async () => {
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openEditForm()

    const lastName = page.getByLabelText('Apellidos')
    await lastName.fill('Quispe')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().lastName).toBe('Quispe')
  })

  it('Subir o reemplazar el CV: lo sube y lo muestra como vigente', async () => {
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openEditForm()
    const pdf = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })

    await expect.element(page.getByText('Aún no subes tu CV')).toBeVisible()
    await page.getByLabelText('Subir CV').upload(pdf)

    await expect.element(page.getByRole('status')).toHaveTextContent('CV actualizado')
    await expect.element(page.getByText('CV cargado')).toBeVisible()
    expect(backend.currentProfile().hasCv).toBe(true)
  })

  it('Subir el CV con subida firmada (Cloudinary): lo sube por formulario y lo deja vigente', async () => {
    backend.useSignedUploads()
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openEditForm()
    const pdf = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })

    await page.getByLabelText('Subir CV').upload(pdf)

    await expect.element(page.getByRole('status')).toHaveTextContent('CV actualizado')
    expect(backend.currentProfile().hasCv).toBe(true)
    expect(backend.signedForms()).toHaveLength(1)
    expect((backend.signedForms()[0].get('file') as File).name).toBe('cv.pdf')
  })

  it('Archivo no soportado: lo rechaza antes de subirlo y explica por qué', async () => {
    await openEditForm()
    const notPdf = new File(['hola'], 'cv.txt', { type: 'text/plain' })

    await page.getByLabelText('Subir CV').upload(notPdf)

    await expect.element(page.getByRole('alert')).toHaveTextContent('El CV debe ser un archivo PDF.')
    expect(backend.currentProfile().hasCv).toBe(false)
  })

  it('Cambiar foto, banner y galería: las sube y las refleja', async () => {
    await openEditForm()
    const photo = new File(['img'], 'foto.png', { type: 'image/png' })
    const banner = new File(['img'], 'banner.png', { type: 'image/png' })
    const galleryPhoto = new File(['img'], 'galeria.png', { type: 'image/png' })

    await page.getByLabelText('Cambiar foto de perfil').upload(photo)
    await expect.element(page.getByRole('img', { name: 'Mi perfil' })).toBeVisible()
    expect(backend.currentProfile().profilePhotoUrl).toBeTruthy()

    await page.getByLabelText('Cambiar banner').upload(banner)
    await expect.element(page.getByRole('img', { name: 'Banner de tu perfil' })).toBeVisible()
    expect(backend.currentProfile().bannerPhotoUrl).toBeTruthy()

    await page.getByLabelText('Agregar foto a la galería').upload(galleryPhoto)
    await expect.element(page.getByRole('img', { name: 'Foto de la galería' })).toBeVisible()
    expect(backend.currentProfile().galleryPhotoUrls).toHaveLength(1)
  })

  it('Habilidades: elegir una sugerencia la agrega como pill', async () => {
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openEditForm()

    await page.getByPlaceholder('Escribe una habilidad y presiona Enter').fill('Enseñ')
    await page.getByRole('option', { name: 'Enseñanza' }).click()

    await expect.element(page.getByRole('button', { name: 'Quitar Enseñanza' })).toBeVisible()
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().skills).toContainEqual({ label: 'Enseñanza', source: 'catalog' })
  })

  it('Habilidades: escribir una que no está en el catálogo la agrega como texto libre', async () => {
    backend.setProfile({ firstName: 'Ana', lastName: 'Torres', documentType: 'dni', documentNumber: '12345678' })
    await openEditForm()

    const input = page.getByPlaceholder('Escribe una habilidad y presiona Enter')
    await input.fill('Apicultura urbana')
    await page.getByRole('button', { name: '+ Agregar "Apicultura urbana"' }).click()

    await expect.element(page.getByRole('button', { name: 'Quitar Apicultura urbana' })).toBeVisible()
    expect(backend.currentProfile().skills).toEqual([])

    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().skills).toContainEqual({ label: 'Apicultura urbana', source: 'free_text' })
  })

  it('Perfil incompleto: muestra qué falta', async () => {
    await openEditForm()

    await expect.element(page.getByText('Perfil incompleto')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'nombres', exact: true })).toBeVisible()
  })

  it('Perfil completo sin foto: está listo para postular', async () => {
    backend.setProfile({
      firstName: 'Ana',
      lastName: 'Torres',
      documentType: 'dni',
      documentNumber: '12345678',
      birthDate: '1998-04-12',
      department: 'Lima',
      province: 'Lima',
      district: 'Miraflores',
      skills: [{ label: 'Tutoría', source: 'catalog' }],
      interests: ['educacion'],
      experience: 'Experiencia en voluntariado',
      bio: 'Me gusta enseñar',
      availability: 'weekends',
    })
    await openEditForm()

    await expect.element(page.getByText('¡Listo para postular!')).toBeVisible()
    await expect.element(page.getByText('100%')).toBeVisible()
    expect(backend.currentProfile().profilePhotoUrl).toBeNull()
  })
})

describe('Mi perfil: causas del catálogo único', () => {
  it('muestra animales y guarda los intereses anteriores con los códigos nuevos', async () => {
    backend.setProfile({
      firstName: 'Ana',
      lastName: 'Torres',
      documentType: 'dni',
      documentNumber: '12345678',
      interests: ['educacion'],
    })
    await openEditForm()

    await expect.element(page.getByRole('button', { name: 'Educación' })).toBeVisible()
    await page.getByRole('button', { name: 'Animales' }).click()
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status').filter({ hasText: 'Perfil guardado' })).toBeVisible()
    expect(backend.currentProfile().interests).toEqual(['education', 'animals'])
  })
})

describe('Mi perfil: ubicación elegida del catálogo', () => {
  const save = async () => {
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect.element(page.getByRole('status').filter({ hasText: 'Perfil guardado' })).toBeVisible()
  }
  const location = () => {
    const { department, province, district } = backend.currentProfile()
    return { department, province, district }
  }
  const required = { firstName: 'Ana', lastName: 'Torres', documentType: 'dni' as const, documentNumber: '12345678' }

  it('Elegir la ubicación: guarda los nombres tal como vienen del catálogo', async () => {
    backend.setProfile(required)
    await openEditForm()

    await page.getByLabelText('Departamento').selectOptions('Lima')
    await page.getByLabelText('Provincia').selectOptions('Lima')
    await page.getByLabelText('Distrito').selectOptions('Miraflores')
    await save()

    expect(location()).toEqual({ department: 'Lima', province: 'Lima', district: 'Miraflores' })
  })

  it('Cambiar el departamento: vacía la provincia y el distrito', async () => {
    backend.setProfile({ ...required, department: 'Cusco', province: 'Cusco', district: 'Wanchaq' })
    await openEditForm()
    await expect.element(page.getByLabelText('Distrito')).toHaveDisplayValue('Wanchaq')

    await page.getByLabelText('Departamento').selectOptions('Lima')

    await expect.element(page.getByLabelText('Provincia')).toHaveValue('')
    await expect.element(page.getByLabelText('Distrito')).toBeDisabled()
  })

  it('Ubicación guardada que coincide: se preselecciona sin importar mayúsculas ni tildes', async () => {
    backend.setProfile({ ...required, department: 'CUSCO', province: 'cusco', district: 'Wánchaq' })
    await openEditForm()

    await expect.element(page.getByLabelText('Departamento')).toHaveDisplayValue('Cusco')
    await expect.element(page.getByLabelText('Distrito')).toHaveDisplayValue('Wanchaq')
    await save()

    expect(location()).toEqual({ department: 'Cusco', province: 'Cusco', district: 'Wanchaq' })
  })

  it('Ubicación guardada que no coincide: avisa, muestra lo guardado y no lo borra al guardar', async () => {
    backend.setProfile({ ...required, department: 'Lima', province: 'Lima', district: 'SJL' })
    await openEditForm()

    await expect.element(page.getByText('Tenías escrito «SJL, Lima, Lima»')).toBeVisible()
    await expect.element(page.getByLabelText('Distrito')).toHaveValue('')
    await save()

    expect(location()).toEqual({ department: 'Lima', province: 'Lima', district: 'SJL' })
  })

  it('El catálogo no carga: avisa y guarda el resto sin cambiar la ubicación', async () => {
    worker.use(http.get(`${API_URL}/locations/departments`, () => HttpResponse.json({}, { status: 500 })))
    backend.setProfile({ ...required, department: 'Cusco', province: 'Cusco', district: 'Wanchaq' })
    await openEditForm()

    await expect.element(page.getByText('No pudimos cargar las ubicaciones')).toBeVisible()
    await page.getByLabelText('Apellidos').fill('Quispe')
    await save()

    expect(backend.currentProfile().lastName).toBe('Quispe')
    expect(location()).toEqual({ department: 'Cusco', province: 'Cusco', district: 'Wanchaq' })
  })
})
