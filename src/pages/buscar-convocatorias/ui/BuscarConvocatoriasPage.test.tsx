import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import {
  createSearchBackend,
  type FakeOpportunity,
  fakeOpportunity,
  type SearchBackend,
  WANCHAQ,
} from '@test/msw/search-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { BuscarConvocatoriasPage } from './BuscarConvocatoriasPage'

let backend: SearchBackend

const LIMA = { lat: -12.121667, lng: -77.029167 }

beforeEach(() => {
  backend = createSearchBackend([
    fakeOpportunity({ title: 'Apoyo escolar', category: 'education', timeSlots: ['weekends'] }),
    fakeOpportunity({ title: 'Clases de lectura', category: 'education', timeSlots: ['weekday_mornings'] }),
    fakeOpportunity({
      title: 'Campaña de salud',
      category: 'health',
      point: LIMA,
      place: { district: 'Miraflores', province: 'Lima', department: 'Lima' },
      districtCode: '150122',
    }),
    fakeOpportunity({
      title: 'Tutorías en línea',
      category: 'culture',
      modality: 'remote',
      point: null,
      place: null,
      districtCode: null,
    }),
  ])
  worker.use(...backend.handlers)
  configureApi({ getAccessToken: () => 'access-token', refreshSession: async () => false, onSessionExpired: endSession })
  startSession({
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: { id: 'volunteer-1', email: 'ana.quispe@correo.com', role: 'volunteer', organization: null },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

const render = (entry: string = ROUTES.search) =>
  renderRoute(<BuscarConvocatoriasPage />, { path: ROUTES.search, initialEntry: entry })

const cardTitles = () =>
  page
    .getByRole('region', { name: 'Resultados' })
    .getByRole('article')
    .elements()
    .map((element) => element.getAttribute('aria-label'))

const lastRequest = () => backend.state.requests.at(-1)!

function browserLocation(answer: 'granted' | 'denied') {
  vi.spyOn(navigator.geolocation, 'getCurrentPosition').mockImplementation((success, error) => {
    if (answer === 'granted') {
      success({ coords: { latitude: WANCHAQ.lat, longitude: WANCHAQ.lng } } as GeolocationPosition)
    } else {
      error?.({ code: 1, message: 'denied' } as GeolocationPositionError)
    }
  })
}

describe('Buscar convocatorias', () => {
  it('Lista sin filtros: las más recientes primero y cuántas son', async () => {
    await render()

    await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent('Hola, Ana. Hay 4 oportunidades para ti.')
    expect(cardTitles()).toEqual(['Tutorías en línea', 'Campaña de salud', 'Clases de lectura', 'Apoyo escolar'])
    await expect
      .element(page.getByRole('article', { name: 'Campaña de salud' }).getByText('Miraflores, Lima'))
      .toBeVisible()
    await expect.element(page.getByRole('article', { name: 'Tutorías en línea' }).getByText('Virtual', { exact: true })).toBeVisible()
  })

  it('Filtros combinados: categoría y "Cuándo" a la vez, guardados en la URL', async () => {
    const { router } = await render()
    await expect.element(page.getByRole('article', { name: 'Apoyo escolar' })).toBeVisible()

    await page.getByRole('button', { name: 'Educación' }).click()
    await page.getByRole('group', { name: 'Cuándo' }).getByRole('button', { name: 'Mañanas' }).click()

    await expect.poll(cardTitles).toEqual(['Clases de lectura'])
    expect(lastRequest().get('category')).toBe('education')
    expect(lastRequest().get('timeSlot')).toBe('weekday_mornings')
    expect(router.state.location.search).toBe('?category=education&timeSlot=weekday_mornings')
  })

  it('busca por texto sin distinguir tildes', async () => {
    await render()
    await page.getByRole('searchbox', { name: 'Buscar convocatorias' }).fill('salud')
    await page.getByRole('button', { name: 'Buscar', exact: true }).click()

    await expect.poll(cardTitles).toEqual(['Campaña de salud'])
  })

  it('pagina en el servidor y conserva la página en la URL', async () => {
    backend = createSearchBackend(Array.from({ length: 15 }, (_, index) => fakeOpportunity({ title: `Oportunidad ${index + 1}` })))
    worker.use(...backend.handlers)
    const { router } = await render()

    await expect.element(page.getByRole('navigation', { name: 'Paginación de convocatorias' })).toBeVisible()
    expect(cardTitles()).toHaveLength(12)
    await page.getByRole('button', { name: 'Página 2' }).click()

    await expect.poll(cardTitles).toHaveLength(3)
    expect(lastRequest().get('page')).toBe('2')
    expect(router.state.location.search).toBe('?page=2')
    await page.getByRole('button', { name: 'Anterior' }).click()
    await expect.poll(cardTitles).toHaveLength(12)
  })

  it('Sin resultados: lo dice y ofrece limpiar los filtros', async () => {
    await render('/opportunities?q=astronomia')

    await expect.element(page.getByText('No encontramos convocatorias con estos filtros')).toBeVisible()
    await page.getByRole('button', { name: 'Limpiar filtros' }).click()
    await expect.poll(cardTitles).toHaveLength(4)
  })

  it('Filtrar por departamento: solo las de ahí, y las virtuales si se elige la modalidad Virtual', async () => {
    await render()
    await page.getByLabelText('Departamento').selectOptions('Lima')
    await expect.poll(cardTitles).toEqual(['Campaña de salud'])
    await expect.element(page.getByText('Incluir virtuales')).not.toBeInTheDocument()

    await page.getByRole('group', { name: 'Modalidad' }).getByRole('button', { name: 'Virtual' }).click()
    await expect.poll(cardTitles).toEqual(['Tutorías en línea'])
    expect(lastRequest().get('department')).toBe('15')
    expect(lastRequest().get('includeRemote')).toBe('true')
  })

  it('Con permiso del navegador: ordena por distancia desde la ubicación actual', async () => {
    browserLocation('granted')
    await render()
    await page.getByRole('switch', { name: 'Cerca de mí' }).click()

    await expect.element(page.getByText('Desde tu ubicación de ahora.')).toBeVisible()
    await expect.poll(cardTitles).toEqual(['Apoyo escolar', 'Clases de lectura'])
    await expect.element(page.getByRole('article', { name: 'Apoyo escolar' }).getByText('a 0 km de ti')).toBeVisible()
    expect(lastRequest().get('near')).toBe('here')
    expect(Number(lastRequest().get('lat'))).toBe(WANCHAQ.lat)

    await page.getByRole('group', { name: 'Radio' }).getByRole('button', { name: '50 km' }).click()
    await expect.poll(() => lastRequest().get('radiusKm')).toBe('50')
  })

  it('Sin permiso del navegador: usa el distrito del perfil', async () => {
    browserLocation('denied')
    backend.state.profilePoint = { ...WANCHAQ, place: 'Wanchaq, Cusco' }
    await render()
    await page.getByRole('switch', { name: 'Cerca de mí' }).click()

    await expect.element(page.getByText('Desde Wanchaq, Cusco, el distrito de tu perfil.')).toBeVisible()
    expect(lastRequest().get('near')).toBe('profile')
    await expect.poll(cardTitles).toEqual(['Apoyo escolar', 'Clases de lectura'])
  })

  it('Sin permiso y sin distrito en el perfil: explica cómo resolverlo', async () => {
    browserLocation('denied')
    await render()
    await page.getByRole('switch', { name: 'Cerca de mí' }).click()

    const notice = page.getByRole('status').filter({ hasText: 'cerca de mí' })
    await expect.element(notice).toHaveTextContent('comparte tu ubicación con el navegador o completa el distrito en tu perfil')
    await expect.element(notice.getByRole('link', { name: 'tu perfil' })).toHaveAttribute('href', ROUTES.profile)
  })

  it('Cambiar a vista de mapa: los mismos resultados como marcadores, con su resumen', async () => {
    await render('/opportunities?category=education')
    await expect.poll(cardTitles).toEqual(['Clases de lectura', 'Apoyo escolar'])

    await page.getByRole('radio', { name: 'Mapa' }).click()

    const map = page.getByRole('region', { name: 'Mapa de convocatorias' })
    await expect.element(map).toBeVisible()
    await expect.element(map.getByRole('link', { name: 'OpenStreetMap' })).toBeVisible()
    await expect.element(map.getByRole('button', { name: '1. Clases de lectura' })).toBeVisible()
    await page.getByRole('button', { name: /Apoyo escolar/ }).first().click()

    const summary = page.getByRole('dialog', { name: 'Resumen de Apoyo escolar' })
    await expect.element(summary.getByRole('link', { name: 'Abrir detalle' })).toBeVisible()
    expect(lastRequest().get('category')).toBe('education')
  })
})

describe('Calendario de cierres', () => {
  const beca = (title: string, endDate: string | null) =>
    fakeOpportunity({
      title,
      origin: 'external',
      type: 'scholarship',
      organization: null,
      institutionName: 'DAAD',
      category: null,
      point: null,
      place: null,
      districtCode: null,
      endDate,
    })

  it('muestra las becas que cierran en el mes, la más próxima primero, y cambia de mes', async () => {
    backend.state.opportunities.push(
      beca('Beca tardía', '2027-01-28'),
      beca('Beca pronta', '2027-01-10'),
      beca('Beca de febrero', '2027-02-05'),
      beca('Beca sin cierre', null),
    )
    await render('/opportunities?view=calendario&mes=2027-01&type=scholarship')

    const agenda = page.getByRole('region', { name: /Agenda de cierres de enero de 2027/ })
    await expect.element(agenda).toBeVisible()
    await expect
      .poll(() => agenda.getByRole('link').elements().map((link) => link.textContent))
      .toEqual(['Beca pronta', 'Beca tardía'])
    expect(lastRequest().get('deadlineFrom')).toBe('2027-01-01')
    expect(lastRequest().get('deadlineTo')).toBe('2027-01-31')
    expect(lastRequest().get('type')).toBe('scholarship')

    await page.getByRole('button', { name: 'Mes siguiente →' }).click()
    await expect.element(page.getByRole('region', { name: /Agenda de cierres de febrero de 2027/ }).getByRole('link', { name: 'Beca de febrero' })).toBeVisible()
    expect(lastRequest().get('deadlineTo')).toBe('2027-02-28')
  })

  it('marca los cierres estimados y explica qué significan', async () => {
    backend.state.opportunities.push({ ...beca('Beca de doctorado', '2027-09-03'), deadlineEstimated: true })
    await render('/opportunities?view=calendario&mes=2027-09&type=scholarship')

    const agenda = page.getByRole('region', { name: /Agenda de cierres de sep?tiembre de 2027/ })
    await expect.element(agenda.getByText('Cierre estimado', { exact: true })).toBeVisible()
    await expect.element(agenda.getByText(/repetimos la del ciclo anterior/)).toBeVisible()
  })

  it('al entrar desde la lista empieza con «Beca» y avisa si el mes no tiene cierres', async () => {
    await render('/opportunities?mes=2030-03')
    await page.getByRole('radio', { name: 'Calendario' }).click()

    await expect.element(page.getByText('Nada cierra en marzo de 2030 con estos filtros')).toBeVisible()
    expect(lastRequest().get('type')).toBe('scholarship')
  })
})

/** A search result as the recommendations carry it. */
function recommended(title: string) {
  const { description: _d, requirements: _r, address: _a, gallery: _g, districtCode: _c, ...opportunity } = fakeOpportunity({
    title,
    category: 'education',
  })
  return opportunity
}

describe('Área académica', () => {
  const beca = (title: string, fields: FakeOpportunity['fields']) =>
    fakeOpportunity({
      title,
      origin: 'external',
      type: 'scholarship',
      organization: null,
      institutionName: 'Fundación Carolina',
      category: null,
      point: null,
      place: null,
      districtCode: null,
      fields,
    })

  beforeEach(() => {
    backend = createSearchBackend([
      fakeOpportunity({ title: 'Apoyo escolar', category: 'education' }),
      beca('Máster en Salud Pública', ['medical_sciences']),
      beca('Máster en Historia', ['humanities']),
      beca('Doctorado 2026', ['any_field']),
      beca('Convocatoria sin área', []),
    ])
    worker.use(...backend.handlers)
  })

  it('filtra por área, lo guarda en la URL y lo envía a la API; «Abierta a todas» entra siempre', async () => {
    const { router } = await render(`${ROUTES.search}?type=scholarship`)
    await page.getByRole('group', { name: 'Área académica' }).getByRole('button', { name: 'Ciencias de la Salud' }).click()

    await expect.poll(() => lastRequest().get('field')).toBe('medical_sciences')
    expect(lastRequest().get('type')).toBe('scholarship')
    await expect.poll(cardTitles).toEqual(['Doctorado 2026', 'Máster en Salud Pública'])
    expect(router.state.location.search).toBe('?type=scholarship&field=medical_sciences')
    await expect
      .element(page.getByRole('article', { name: 'Máster en Salud Pública' }).getByRole('list', { name: 'Área académica' }))
      .toHaveTextContent('Ciencias de la Salud')
  })

  it('con solo voluntariados no muestra las áreas ni las envía', async () => {
    await render(`${ROUTES.search}?type=volunteering&field=humanities`)
    await expect.element(page.getByRole('group', { name: 'Causas de voluntariado' })).toBeVisible()
    expect(page.getByRole('group', { name: 'Área académica' }).elements()).toHaveLength(0)
    await expect.poll(() => lastRequest().has('field')).toBe(false)
  })

  it('con solo becas oculta las causas y no envía la causa elegida', async () => {
    await render(`${ROUTES.search}?category=education`)
    await page.getByRole('group', { name: 'Tipo de oportunidad' }).getByRole('button', { name: 'Beca' }).click()

    await expect.poll(() => lastRequest().get('type')).toBe('scholarship')
    expect(lastRequest().has('category')).toBe(false)
    expect(page.getByRole('group', { name: 'Causas de voluntariado' }).elements()).toHaveLength(0)
  })

  it('«Limpiar» también quita las áreas', async () => {
    await render(`${ROUTES.search}?type=scholarship&field=humanities`)
    await expect.poll(() => lastRequest().get('field')).toBe('humanities')
    await page.getByRole('button', { name: 'Limpiar', exact: true }).click()
    await expect.poll(() => lastRequest().has('field')).toBe(false)
  })
})

describe('Recomendadas para ti', () => {
  it('Ver recomendaciones: cada una con su afinidad, razones y advertencias', async () => {
    backend.state.recommendations = {
      modelVersion: 'content-v1',
      profileComplete: true,
      warnings: [],
      items: [
        {
          opportunity: recommended('Mentoría escolar'),
          score: 81,
          reasons: ['Coincide en Trabajo con niños.', 'Es de Educación, una causa que te interesa.'],
          warnings: [],
        },
        {
          opportunity: recommended('Refuerzo de matemática'),
          score: 52,
          reasons: ['Coincide en Matemática.'],
          warnings: ['El horario no coincide con tu disponibilidad.'],
        },
      ],
    }

    await render()

    const section = page.getByRole('region', { name: 'Recomendadas para ti' })
    await expect.element(section.getByRole('article', { name: 'Mentoría escolar' })).toBeVisible()
    await expect.element(section.getByText('81 % de afinidad')).toBeVisible()
    await expect
      .element(section.getByRole('list', { name: 'Por qué te recomendamos Mentoría escolar' }))
      .toHaveTextContent('Coincide en Trabajo con niños.')
    await expect
      .element(section.getByRole('list', { name: 'Ten en cuenta sobre Refuerzo de matemática' }))
      .toHaveTextContent('El horario no coincide con tu disponibilidad.')
  })

  it('Perfil incompleto: muestra el aviso con un enlace a Mi perfil', async () => {
    backend.state.recommendations = {
      modelVersion: 'content-v1',
      profileComplete: false,
      warnings: ['Completa tu perfil para recibir recomendaciones.'],
      items: [],
    }

    await render()

    const section = page.getByRole('region', { name: 'Recomendadas para ti' })
    await expect.element(section.getByText('Completa tu perfil para recibir recomendaciones.')).toBeVisible()
    await expect.element(section.getByRole('link', { name: 'Ir a mi perfil' })).toHaveAttribute('href', ROUTES.profile)
  })

  it('Búsqueda con filtros: la sección deja de mostrarse', async () => {
    backend.state.recommendations = {
      modelVersion: 'content-v1',
      profileComplete: true,
      warnings: [],
      items: [{ opportunity: recommended('Mentoría escolar'), score: 81, reasons: [], warnings: [] }],
    }

    await render(`${ROUTES.search}?category=education`)

    await expect.element(page.getByRole('article', { name: 'Apoyo escolar' })).toBeVisible()
    await expect.element(page.getByRole('region', { name: 'Recomendadas para ti' })).not.toBeInTheDocument()
  })

  it('Recomendaciones no disponibles: no muestra la sección y la búsqueda funciona', async () => {
    backend.state.recommendations = 'error'

    await render()

    await expect.element(page.getByRole('article', { name: 'Apoyo escolar' })).toBeVisible()
    await expect.element(page.getByRole('region', { name: 'Recomendadas para ti' })).not.toBeInTheDocument()
  })
})

describe('Recomendadas para ti: clic', () => {
  const renderWithDetail = () =>
    renderRoute(<BuscarConvocatoriasPage />, {
      path: ROUTES.search,
      routes: [{ path: ROUTES.opportunityDetail, element: <h1>Detalle</h1> }],
    })

  beforeEach(() => {
    backend.state.recommendations = {
      modelVersion: 'content-v1',
      profileComplete: true,
      warnings: [],
      items: [{ id: 'rec-1', opportunity: recommended('Mentoría escolar'), score: 81, reasons: [], warnings: [] }],
    }
  })

  it('Abrir una recomendación: avisa el clic con su id y abre el detalle', async () => {
    await renderWithDetail()

    await page.getByRole('region', { name: 'Recomendadas para ti' }).getByRole('link', { name: 'Ver Mentoría escolar' }).click()

    await expect.element(page.getByRole('heading', { name: 'Detalle' })).toBeVisible()
    await expect.poll(() => backend.state.clicks).toEqual(['rec-1'])
  })

  it('El aviso falla: abre el detalle igual y no muestra ningún error', async () => {
    backend.state.clickFails = true
    await renderWithDetail()

    await page.getByRole('region', { name: 'Recomendadas para ti' }).getByRole('link', { name: 'Ver Mentoría escolar' }).click()

    await expect.element(page.getByRole('heading', { name: 'Detalle' })).toBeVisible()
    await expect.poll(() => backend.state.clicks).toEqual(['rec-1'])
    await expect.element(page.getByRole('alert')).not.toBeInTheDocument()
  })

  it('Abrir desde la búsqueda: no avisa ningún clic de recomendación', async () => {
    await renderWithDetail()

    await page.getByRole('region', { name: 'Resultados' }).getByRole('link', { name: 'Ver Apoyo escolar' }).click()

    await expect.element(page.getByRole('heading', { name: 'Detalle' })).toBeVisible()
    expect(backend.state.clicks).toEqual([])
  })
})

describe('Recomendadas para ti: carrusel', () => {
  it('Muestra todas en una fila y avanza con las flechas, sin moverse solo', async () => {
    await page.viewport(1280, 900)
    backend.state.recommendations = {
      modelVersion: 'content-v1',
      profileComplete: true,
      warnings: [],
      items: ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco'].map((title, index) => ({
        opportunity: recommended(`Recomendada ${title}`),
        score: 90 - index,
        reasons: [],
        warnings: [],
      })),
    }

    await render()

    const section = page.getByRole('region', { name: 'Recomendadas para ti' })
    await expect.element(section.getByRole('article', { name: 'Recomendada Cinco' })).toBeInTheDocument()
    const previous = section.getByRole('button', { name: 'Recomendaciones anteriores' })
    const next = section.getByRole('button', { name: 'Más recomendaciones' })
    await expect.element(previous).toBeDisabled()
    await expect.element(next).toBeEnabled()
    const track = section.getByRole('list').first().element() as HTMLElement
    const start = track.scrollLeft

    await next.click()

    await expect.poll(() => track.scrollLeft).toBeGreaterThan(start + 100)
    await expect.element(previous).toBeEnabled()
    await expect.element(section.getByRole('button', { name: 'Ir al grupo 2 de 2' })).toHaveAttribute('aria-current', 'true')

    await section.getByRole('button', { name: 'Ir al grupo 1 de 2' }).click()

    await expect.element(previous).toBeDisabled()
  })
})
