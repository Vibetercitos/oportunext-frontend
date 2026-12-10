import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { createOpportunityBackend, type OpportunityBackend } from '@test/msw/opportunity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { recognizePlace, recognizePoster } from '../model/publication-models'
import { GestorConvocatoriaNuevaPage } from './GestorConvocatoriaNuevaPage'

vi.mock('../model/publication-models', () => ({ recognizePlace: vi.fn(), recognizePoster: vi.fn() }))

let backend: OpportunityBackend

beforeEach(() => {
  vi.mocked(recognizePlace).mockReset().mockResolvedValue(undefined)
  vi.mocked(recognizePoster).mockReset()
  backend = createOpportunityBackend()
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: endSession })
  startSession({
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: { id: 'manager-1', email: 'gestor@techo.org', role: 'manager', organization: { id: 'org-1', name: 'Techo Perú' } },
  })
})

const bothRoutes = (initialEntry: string) => ({
  path: ROUTES.newOpportunity,
  initialEntry,
  routes: [{ path: ROUTES.editOpportunity, element: <GestorConvocatoriaNuevaPage /> }],
})

describe('Nueva convocatoria (página)', () => {
  it('solo analiza a pedido y aplica sugerencias a campos vacíos sin crear un borrador', async () => {
    vi.mocked(recognizePlace).mockResolvedValue('Arequipa')
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByText('Importar desde una publicación', { exact: true }).click()
    await page.getByLabelText('Requisitos *').fill('Un requisito escrito por el gestor')
    await page.getByLabelText('Texto de la publicación').fill('Voluntariado en Arequipa\nCupos: 17\nRequisitos: Otro requisito')

    expect(recognizePlace).not.toHaveBeenCalled()
    expect(recognizePoster).not.toHaveBeenCalled()
    await page.getByRole('button', { name: 'Analizar publicación' }).click()
    await expect.element(page.getByText('Lugar (solo referencia)')).toBeVisible()
    await expect.element(page.getByText('Arequipa', { exact: true }).last()).toBeVisible()
    await expect.element(page.getByLabelText('Cupos *')).toHaveValue(null)

    await page.getByRole('button', { name: 'Aplicar a campos vacíos' }).click()
    await expect.element(page.getByLabelText('Cupos *')).toHaveValue(17)
    await expect.element(page.getByLabelText('Requisitos *')).toHaveValue('Un requisito escrito por el gestor')
    await expect.element(page.getByLabelText('Departamento *')).toHaveValue('')
    expect(backend.all()).toEqual([])
  })

  it('permite corregir un afiche que el OCR no pudo procesar y volver a analizar', async () => {
    vi.mocked(recognizePoster).mockRejectedValueOnce(new Error('OCR')).mockResolvedValueOnce('Horario: Sábados')
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByText('Importar desde una publicación', { exact: true }).click()
    const file = page.getByLabelText('Afiche (JPG, PNG o WebP, hasta 5 MB)')
    const analyze = page.getByRole('button', { name: 'Analizar publicación' })
    await file.upload(new File(['x'], 'texto.txt', { type: 'text/plain' }))
    await expect.element(page.getByRole('alert')).toHaveTextContent('Elige un afiche JPG, PNG o WebP')
    await expect.element(analyze).toBeDisabled()
    expect(recognizePoster).not.toHaveBeenCalled()
    await file.upload(new File(['fixture'], 'afiche.webp', { type: 'image/webp' }))
    await analyze.click()
    await expect.element(page.getByRole('alert')).toHaveTextContent('No pudimos leer el afiche')
    await analyze.click()
    await page.getByRole('button', { name: 'Aplicar a campos vacíos' }).click()
    await expect.element(page.getByLabelText('Horario *')).toHaveValue('Sábados')
    expect(backend.all()).toEqual([])
  })

  it('muestra la vista previa local y recupera el texto al quitar el afiche', async () => {
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByText('Importar desde una publicación', { exact: true }).click()
    const text = page.getByLabelText('Texto de la publicación')
    await text.fill('Cupos: 17')
    await expect.element(page.getByRole('button', { name: 'Subir afiche' })).toBeVisible()

    const canvas = document.createElement('canvas')
    const png = await fetch(canvas.toDataURL()).then((response) => response.blob())
    await page.getByLabelText('Afiche (JPG, PNG o WebP, hasta 5 MB)').upload(new File([png], 'afiche.png', { type: 'image/png' }))
    await expect.element(page.getByRole('img', { name: 'Vista previa del afiche' })).toBeVisible()
    await expect.element(page.getByText('afiche.png', { exact: true })).toBeVisible()
    await expect.element(text).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Quitar afiche' }).click()
    await expect.element(text).toHaveValue('Cupos: 17')
    await expect.element(page.getByRole('button', { name: 'Subir afiche' })).toHaveFocus()
    expect(recognizePoster).not.toHaveBeenCalled()
    expect(backend.all()).toEqual([])
  })

  it('permite corregir el texto detectado y extraer de nuevo sin repetir el OCR', async () => {
    vi.mocked(recognizePoster).mockResolvedValue('Voluntarios\nLUNES VIERNES\nDE Y DE\nAGO. AGO.')
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByText('Importar desde una publicación', { exact: true }).click()
    await page.getByLabelText('Afiche (JPG, PNG o WebP, hasta 5 MB)').upload(new File(['fixture'], 'afiche.webp', { type: 'image/webp' }))
    await page.getByRole('button', { name: 'Analizar publicación' }).click()

    const detectedText = page.getByLabelText('Texto detectado en el afiche')
    await expect.element(page.getByText(/No encontramos datos claros/)).toBeVisible()
    await expect.element(detectedText).not.toBeVisible()
    await page.getByRole('button', { name: 'Completar formulario manualmente' }).click()
    await expect.element(page.getByLabelText('Título *')).toHaveFocus()
    await page.getByText('Corregir texto detectado', { exact: true }).click()
    await expect.element(detectedText).toHaveValue('Voluntarios\nLUNES VIERNES\nDE Y DE\nAGO. AGO.')
    await detectedText.fill('Inicio: 17/08/2026\nLugar: Palacio de la Cultura\nHorario: 8:00 a.m.')
    await page.getByRole('button', { name: 'Volver a analizar texto' }).click()
    await expect.element(page.getByText('Palacio de la Cultura', { exact: true })).toBeVisible()
    await detectedText.fill('Inicio: 17/08/2026\nLugar: Palacio de la Cultura\nHorario: 9:00 a.m.')
    await expect.element(page.getByRole('button', { name: 'Aplicar a campos vacíos' })).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Volver a analizar texto' }).click()
    await page.getByRole('button', { name: 'Aplicar a campos vacíos' }).click()
    await expect.element(page.getByLabelText('Horario *')).toHaveValue('9:00 a.m.')
    expect(recognizePoster).toHaveBeenCalledTimes(1)
    expect(backend.all()).toEqual([])
  })

  it('al guardar el borrador pasa a su URL de edición y conserva lo escrito', async () => {
    const { router } = await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByLabelText('Título *').fill('Taller de lectura')
    await page.getByLabelText('Requisitos *').fill('Mayor de edad')

    await page.getByRole('button', { name: 'Guardar borrador' }).click()

    await expect.poll(() => backend.all().length).toBe(1)
    const [draft] = backend.all()
    await expect.poll(() => router.state.location.pathname).toBe(`/manager/opportunities/${draft.id}/edit`)
    await expect.element(page.getByRole('heading', { name: 'Edita tu convocatoria' })).toBeVisible()
    await expect.element(page.getByLabelText('Requisitos *')).toHaveValue('Mayor de edad')
  })

  it('publicar una convocatoria nueva incompleta deja los errores a la vista', async () => {
    const { router } = await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(ROUTES.newOpportunity))
    await page.getByLabelText('Título *').fill('Solo título')

    await page.getByRole('button', { name: 'Publicar convocatoria' }).click()

    await expect.element(page.getByRole('alert')).toHaveTextContent('Revisa los datos marcados.')
    await expect.element(page.getByLabelText('Descripción *')).toHaveAttribute('aria-invalid', 'true')
    expect(router.state.location.pathname).toMatch(/\/edit$/)
    expect(backend.all().map((o) => o.status)).toEqual(['draft'])
  })

  it('Seguir editando un borrador: muestra los datos guardados', async () => {
    const draft = backend.seed({
      title: 'Jornada de limpieza del río',
      category: 'environment',
      skills: ['Paciencia'],
      location: {
        districtCode: '080108',
        district: 'Wanchaq',
        province: 'Cusco',
        department: 'Cusco',
        address: 'Av. Tullumayo 123',
        lat: -13.5208,
        lng: -71.9734,
      },
    })
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(`/manager/opportunities/${draft.id}/edit`))

    await expect.element(page.getByLabelText('Título *')).toHaveValue('Jornada de limpieza del río')
    await expect.element(page.getByRole('button', { name: 'Ambiente' })).toHaveAttribute('aria-pressed', 'true')
    await expect.element(page.getByRole('button', { name: 'Paciencia' })).toHaveAttribute('aria-pressed', 'true')
    await expect.element(page.getByLabelText('Distrito *')).toHaveValue('080108')
    await expect.element(page.getByLabelText('Dirección *')).toHaveValue('Av. Tullumayo 123')
    await expect.element(page.getByRole('button', { name: 'Ubicación de la convocatoria' })).toBeVisible()
  })

  it('Convocatoria cerrada o dada de baja: avisa y no muestra el formulario', async () => {
    const removed = backend.seed({
      title: 'Colecta de útiles',
      status: 'removed',
      removal: { reason: 'Cobro al voluntario', origin: 'admin', removedAt: new Date().toISOString() },
    })
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes(`/manager/opportunities/${removed.id}/edit`))

    await expect.element(page.getByRole('status')).toHaveTextContent('"Colecta de útiles" ya no se puede modificar porque fue dada de baja.')
    await expect.element(page.getByLabelText('Título *')).not.toBeInTheDocument()
  })

  it('una convocatoria de otra organización o inexistente no se puede abrir', async () => {
    await renderRoute(<GestorConvocatoriaNuevaPage />, bothRoutes('/manager/opportunities/no-existe/edit'))
    await expect.element(page.getByRole('alert')).toHaveTextContent('No encontramos esta convocatoria')
  })
})
