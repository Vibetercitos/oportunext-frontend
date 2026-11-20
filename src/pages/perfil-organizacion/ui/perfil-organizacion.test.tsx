import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import {
  createOrganizationProfileBackend,
  type OrganizationProfileBackend,
} from '@test/msw/organization-profile-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { MiOrganizacionPage } from './MiOrganizacionPage'
import { OrganizacionPage } from './OrganizacionPage'

let backend: OrganizationProfileBackend

beforeEach(() => {
  backend = createOrganizationProfileBackend('org-1')
  worker.use(...backend.handlers)
  configureApi({
    getAccessToken: () => 'access-token',
    refreshSession: async () => false,
    onSessionExpired: endSession,
  })
})

function loginAsManager() {
  startSession({
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: {
      id: 'manager-1',
      email: 'gestor@techo.org',
      role: 'manager',
      organization: { id: 'org-1', name: 'Techo Perú' },
    },
  })
}

describe('Mi organización (gestor)', () => {
  it('Guardar el perfil: confirma el guardado y refleja los nuevos datos', async () => {
    loginAsManager()
    await renderRoute(<MiOrganizacionPage />, { path: '/manager/organization' })
    await expect.element(page.getByLabelText('Descripción')).toBeInTheDocument()

    await page.getByLabelText('Descripción').fill('Apoyamos campañas comunitarias')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().description).toBe('Apoyamos campañas comunitarias')
  })

  it('Cambiar logo: lo sube y lo refleja', async () => {
    loginAsManager()
    await renderRoute(<MiOrganizacionPage />, { path: '/manager/organization' })
    await expect.element(page.getByLabelText('Descripción')).toBeInTheDocument()
    const image = new File(['img'], 'logo.png', { type: 'image/png' })

    await page.getByLabelText('Cambiar logo').upload(image)

    await expect.element(page.getByRole('img', { name: 'Techo Perú' }).first()).toBeVisible()
    expect(backend.currentProfile().logoUrl).toBeTruthy()
  })

  it('Cambiar logo con subida firmada (Cloudinary): lo sube por formulario y lo refleja', async () => {
    backend.useSignedUploads()
    loginAsManager()
    await renderRoute(<MiOrganizacionPage />, { path: '/manager/organization' })
    await expect.element(page.getByLabelText('Descripción')).toBeInTheDocument()
    const image = new File(['img'], 'logo.png', { type: 'image/png' })

    await page.getByLabelText('Cambiar logo').upload(image)

    await expect.element(page.getByRole('img', { name: 'Techo Perú' }).first()).toBeVisible()
    expect(backend.currentProfile().logoUrl).toBeTruthy()
    expect(backend.signedForms()).toHaveLength(1)
    expect(backend.signedForms()[0].get('signature')).toBe('signed')
  })

  it('Elegir una causa: guarda la categoría seleccionada', async () => {
    loginAsManager()
    await renderRoute(<MiOrganizacionPage />, { path: '/manager/organization' })
    await expect.element(page.getByLabelText('Descripción')).toBeInTheDocument()

    await page.getByRole('button', { name: 'Educación' }).click()
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(backend.currentProfile().category).toBe('educacion')
  })

  it('Agregar foto a la galería: la sube y la agrega', async () => {
    loginAsManager()
    await renderRoute(<MiOrganizacionPage />, { path: '/manager/organization' })
    await expect.element(page.getByLabelText('Descripción')).toBeInTheDocument()
    const image = new File(['img'], 'foto.png', { type: 'image/png' })

    await page.getByLabelText('Agregar foto a la galería').upload(image)

    await expect.element(page.getByRole('img', { name: 'Foto de la galería' }).first()).toBeVisible()
    expect(backend.currentProfile().galleryUrls).toHaveLength(1)
  })

  it('Página pública: la vista previa refleja los datos guardados', async () => {
    loginAsManager()
    backend.setProfile({ description: 'Apoyamos campañas comunitarias' })
    await renderRoute(<MiOrganizacionPage />, { path: '/manager/organization' })

    await expect.element(page.getByText('PÁGINA PÚBLICA')).toBeVisible()
    await expect
      .element(page.getByRole('complementary').getByText('Apoyamos campañas comunitarias'))
      .toBeVisible()
  })
})

describe('Perfil público de la organización', () => {
  it('cualquier rol autenticado ve el perfil publicado', async () => {
    backend.setProfile({
      description: 'Brindamos apoyo comunitario',
      category: 'educacion',
      district: 'Miraflores',
      department: 'Lima',
    })
    startSession({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user: { id: 'volunteer-1', email: 'ana@correo.com', role: 'volunteer', organization: null },
    })

    await renderRoute(<OrganizacionPage />, {
      path: '/organizations/:id',
      initialEntry: '/organizations/org-1',
    })

    await expect.element(page.getByRole('heading', { name: 'Techo Perú' })).toBeVisible()
    await expect.element(page.getByText('Brindamos apoyo comunitario')).toBeVisible()
    await expect.element(page.getByText('Miraflores, Lima')).toBeVisible()
  })

  it('muestra sus convocatorias publicadas con el nombre de la categoría', async () => {
    backend.setProfile({
      publishedOpportunities: [{ id: 'opp-1', title: 'Apoyo escolar en Wanchaq', area: 'education' }],
    })
    loginAsManager()

    await renderRoute(<OrganizacionPage />, {
      path: '/organizations/:id',
      initialEntry: '/organizations/org-1',
    })

    await expect
      .element(page.getByRole('link', { name: 'Apoyo escolar en Wanchaq' }))
      .toHaveAttribute('href', '/opportunities/opp-1')
    await expect.element(page.getByText('Educación', { exact: true })).toBeVisible()
  })
})
