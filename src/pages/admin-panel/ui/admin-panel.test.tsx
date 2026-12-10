import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { http, HttpResponse } from 'msw'
import { type AdminBackend, createAdminBackend } from '@test/msw/admin-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { endSession, startSession } from '@/entities/session'
import { configureApi } from '@/shared/api'
import { API_URL } from '@/shared/config'
import { AdminAreasPage } from './AdminAreasPage'
import { AdminConvocatoriasPage } from './AdminConvocatoriasPage'
import { AdminConvocatoriaDetailPage } from './AdminConvocatoriaDetailPage'
import { AdminDenunciasPage } from './AdminDenunciasPage'
import { AdminOrganizacionesPage } from './AdminOrganizacionesPage'
import { AdminUsuariosPage } from './AdminUsuariosPage'

let backend: AdminBackend

beforeEach(() => {
  localStorage.removeItem('admin-opportunity-saved-views-v1')
  localStorage.removeItem('admin-opportunity-view')
  backend = createAdminBackend()
  worker.use(...backend.handlers)
  configureApi({
    getAccessToken: () => 'access-token',
    refreshSession: async () => false,
    onSessionExpired: endSession,
  })
  startSession({
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: { id: 'admin-1', email: 'admin@oportunext.test', role: 'admin', organization: null },
  })
})

describe('Panel de administración: organizaciones', () => {
  it('solicita la segunda página y cambia el detalle seleccionado', async () => {
    worker.use(http.get(`${API_URL}/admin/organizations`, ({ request }) => {
      const current = Number(new URL(request.url).searchParams.get('page') ?? 1)
      const items = Array.from({ length: 11 }, (_, index) => ({ id: `org-${index + 1}`, name: `Organización ${index + 1}`, isActive: true, managers: [], createdAt: '2026-10-12T15:00:00.000Z' }))
      const size = Number(new URL(request.url).searchParams.get('pageSize') ?? 10)
      return HttpResponse.json({ items: items.slice((current - 1) * size, current * size), total: items.length, page: current, pageSize: size })
    }))
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await expect.element(page.getByRole('heading', { level: 2, name: 'Organización 1' })).toBeVisible()
    await page.getByRole('button', { name: 'Página siguiente' }).click()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Organización 11' })).toBeVisible()
    await expect.element(page.getByRole('navigation', { name: 'Paginación' })).toHaveTextContent('11–11 de 11')
  })

  it('Alta y desactivación: la nueva organización deja de figurar activa', async () => {
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await page.getByRole('button', { name: '+ Alta' }).click()
    await page.getByLabelText('Nombre de la organización').fill('Manos Unidas')
    await page.getByLabelText('Nombres del gestor').fill('Luis')
    await page.getByLabelText('Apellidos del gestor').fill('Quispe')
    await page.getByLabelText('Correo del gestor').fill('gestor@manos.org')
    await page.getByRole('button', { name: 'Crear organización' }).click()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Manos Unidas' })).toBeVisible()
    await page.getByRole('button', { name: 'Desactivar' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Organización desactivada')
    await expect.element(page.getByRole('button', { name: 'Activar' })).toBeVisible()
    expect(backend.organization('Manos Unidas')?.isActive).toBe(false)
  })
  it('Alta exitosa: crea la organización con su gestor y la selecciona', async () => {
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await page.getByRole('button', { name: '+ Alta' }).click()
    await page.getByLabelText('Nombre de la organización').fill('Manos Unidas')
    await page.getByLabelText('Nombres del gestor').fill('Luis')
    await page.getByLabelText('Apellidos del gestor').fill('Quispe')
    await page.getByLabelText('Correo del gestor').fill('gestor@manos.org')
    await page.getByRole('button', { name: 'Crear organización' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Organización creada')
    await expect.element(page.getByRole('heading', { level: 2, name: 'Manos Unidas' })).toBeVisible()
    expect(backend.organization('Manos Unidas')?.managers[0]).toMatchObject({ email: 'gestor@manos.org', displayName: 'Luis Quispe' })
  })

  it('Desactivar una organización: queda desactivada y se avisa el efecto', async () => {
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await page.getByRole('button', { name: 'Desactivar' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('sus gestores ya no pueden iniciar sesión')
    await expect.element(page.getByRole('button', { name: 'Activar' })).toBeVisible()
    expect(backend.organization('Techo Perú')?.isActive).toBe(false)
  })
})

describe('Panel de administración: denuncias', () => {
  it('pagina los grupos de denuncias sin perder el total', async () => {
    const groups = Array.from({ length: 9 }, (_, index) => ({ opportunityId: `opp-${index + 1}`, title: `Convocatoria ${index + 1}`, count: 1, reports: [{ id: `report-${index + 1}`, reason: 'misleading', comment: null, createdAt: '2026-10-12T15:00:00.000Z' }] }))
    worker.use(http.get(`${API_URL}/admin/reports`, () => HttpResponse.json(groups)))
    await renderRoute(<AdminDenunciasPage />, { path: '/admin/reports' })
    await page.getByRole('button', { name: 'Página siguiente' }).click()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Convocatoria 9' })).toBeVisible()
    await expect.element(page.getByRole('navigation', { name: 'Paginación' })).toHaveTextContent('9–9 de 9')
  })

  it('desestima una denuncia y deja la convocatoria publicada', async () => {
    await renderRoute(<AdminDenunciasPage />, { path: '/admin/reports' })
    await expect.element(page.getByRole('heading', { level: 2, name: 'Taller de lectura' })).toBeVisible()
    await page.getByRole('button', { name: 'Otro…' }).click()
    await page.getByLabelText('Motivo de la decisión (lo verá el gestor si das de baja)').fill('No hay evidencia')
    await page.getByRole('button', { name: 'Desestimar' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Denuncia desestimada')
    expect(backend.pendingReports()[0]?.count).toBe(1)
    expect(backend.opportunity('opp-1')?.status).toBe('published')
  })

  it('confirma una denuncia y la retira de la bandeja', async () => {
    await renderRoute(<AdminDenunciasPage />, { path: '/admin/reports' })
    await expect.element(page.getByRole('heading', { level: 2, name: 'Taller de lectura' })).toBeVisible()
    await page.getByRole('button', { name: 'Otro…' }).click()
    await page.getByLabelText('Motivo de la decisión (lo verá el gestor si das de baja)').fill('Cobro a voluntarios')
    await page.getByRole('button', { name: 'Dar de baja' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Convocatoria dada de baja')
    await expect.element(page.getByText('No hay denuncias pendientes.')).toBeVisible()
    expect(backend.pendingReports()).toEqual([])
    expect(backend.opportunity('opp-1')?.removal).toMatchObject({ origin: 'report', reason: 'Cobro a voluntarios' })
  })
})

describe('Panel de administración: usuarios', () => {
  it('pagina usuarios conservando el filtro por rol', async () => {
    worker.use(http.get(`${API_URL}/admin/users`, ({ request }) => {
      const url = new URL(request.url)
      const current = Number(url.searchParams.get('page') ?? 1)
      const size = Number(url.searchParams.get('pageSize') ?? 10)
      const items = Array.from({ length: 11 }, (_, index) => ({ id: `u-${index + 1}`, email: `gestor${index + 1}@correo.com`, role: 'manager', isActive: true, organization: null, createdAt: '2026-10-12T15:00:00.000Z' }))
      return HttpResponse.json({ items: url.searchParams.get('role') === 'volunteer' ? [] : items.slice((current - 1) * size, current * size), total: url.searchParams.get('role') === 'volunteer' ? 0 : items.length, page: current, pageSize: size })
    }))
    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await page.getByRole('button', { name: 'Gestores' }).click()
    await page.getByRole('navigation', { name: 'Paginación', exact: true }).getByRole('button', { name: 'Página siguiente' }).click()
    await expect.element(page.getByRole('heading', { level: 2, name: 'gestor11@correo.com' })).toBeVisible()
    await expect.element(page.getByRole('navigation', { name: 'Paginación' })).toHaveTextContent('11–11 de 11')
  })

  it('Desactivar un usuario y ver su registro de auditoría', async () => {
    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await expect.element(page.getByRole('heading', { level: 2, name: 'Ana Torres' })).toBeVisible()
    await expect.element(page.getByText('postulaciones', { exact: true })).toBeVisible()
    await expect.element(page.getByRole('list', { name: 'Registro de auditoría' })).toHaveTextContent('cv.read')

    await page.getByRole('button', { name: 'Desactivar cuenta' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Cuenta desactivada')
    expect(backend.user('ana@correo.com')?.isActive).toBe(false)
  })

  it('Filtrar por rol: muestra solo los gestores', async () => {
    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await page.getByRole('button', { name: 'Gestores' }).click()

    await expect.element(page.getByRole('heading', { level: 2, name: 'gestor@techo.org' })).toBeVisible()
    await expect.element(page.getByRole('list', { name: 'Usuarios' })).not.toHaveTextContent('ana@correo.com')
  })

  it('pagina el registro de auditoría sin acumular eventos anteriores y permite volver', async () => {
    const events = Array.from({ length: 11 }, (_, index) => ({
      id: `audit-${index + 1}`,
      actorId: 'u-1',
      actorRole: 'volunteer',
      action: index === 10 ? 'audit.last' : `audit.event.${index + 1}`,
      resourceType: 'cv',
      resourceId: 'u-1',
      outcome: 'allowed',
      occurredAt: '2026-10-12T15:00:00.000Z',
    }))
    worker.use(http.get(`${API_URL}/admin/users/:id/audit`, ({ request }) => {
      const query = new URL(request.url).searchParams
      const pageNumber = Number(query.get('page'))
      const pageSize = Number(query.get('pageSize'))
      return HttpResponse.json({ items: events.slice((pageNumber - 1) * pageSize, pageNumber * pageSize), total: events.length, page: pageNumber, pageSize })
    }))

    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    const audit = page.getByRole('list', { name: 'Registro de auditoría' })
    await expect.element(audit).toHaveTextContent('audit.event.1')
    const pagination = page.getByRole('navigation', { name: 'Paginación de auditoría' })
    await expect.element(pagination).toHaveTextContent('1–5 de 11')
    await pagination.getByRole('button', { name: 'Página siguiente' }).click()
    await expect.element(audit).toHaveTextContent('audit.event.6')
    await expect.element(audit.getByText('audit.event.1', { exact: true })).not.toBeInTheDocument()
    await expect.element(pagination).toHaveTextContent('6–10 de 11')
    await pagination.getByRole('button', { name: 'Página siguiente' }).click()
    await expect.element(audit).toHaveTextContent('audit.last')
    await expect.element(audit).not.toHaveTextContent('audit.event.6')
    await expect.element(pagination).toHaveTextContent('11–11 de 11')
    await pagination.getByRole('button', { name: 'Página anterior' }).click()
    await expect.element(audit).toHaveTextContent('audit.event.6')
    await page.getByRole('list', { name: 'Usuarios' }).getByRole('button', { name: /gestor@techo.org/ }).click()
    await expect.element(page.getByRole('navigation', { name: 'Paginación de auditoría' })).toHaveTextContent('1–5 de 11')
  })

  it('Muestra el estado vacío si el usuario no tiene eventos de auditoría', async () => {
    worker.use(http.get(`${API_URL}/admin/users/:id/audit`, () =>
      HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 10 }),
    ))

    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await expect.element(page.getByText('Sin eventos registrados.')).toBeVisible()
  })
})

describe('Panel de administración: convocatorias', () => {
  it('guarda una vista con nombre y restaura estado, búsqueda, departamento, pestaña y orden', async () => {
    worker.use(http.get(`${API_URL}/admin/opportunities`, () => HttpResponse.json({
      items: [{ ...backend.opportunity('opp-1'), location: { department: 'Cusco' } }],
      total: 1, page: 1, pageSize: 20,
    })))
    const { router } = await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: 'Filtros' }).click()
    await page.getByRole('menuitemradio', { name: 'Publicada' }).click()
    await page.getByRole('button', { name: 'Con denuncias' }).click()
    await page.getByLabelText('Buscar en esta página').fill('Taller')
    await page.getByRole('button', { name: 'Filtros' }).click()
    await page.getByRole('button', { name: 'Cusco' }).click()
    await page.getByRole('button', { name: 'Ordenar' }).click()
    await page.getByRole('button', { name: 'Fecha de cierre' }).click()
    await page.getByRole('button', { name: '+ Vista guardada' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Guardar vista de convocatorias' })).toHaveTextContent('Departamento: Cusco')
    await page.getByLabelText('Nombre de la vista').fill('Alertas Cusco')
    await page.getByRole('button', { name: 'Guardar vista' }).click()
    await expect.element(page.getByRole('button', { name: 'Vistas guardadas (1)' })).toBeVisible()

    await page.getByRole('button', { name: 'Todas', exact: true }).click()
    await page.getByLabelText('Buscar en esta página').fill('')
    await page.getByRole('button', { name: 'Depto: Cusco ×' }).click()
    await page.getByRole('button', { name: 'Estado: Publicada ×' }).click()
    await page.getByRole('button', { name: 'Ordenar' }).click()
    await page.getByRole('button', { name: 'Nombre' }).click()

    await router.navigate('/otra-ruta')
    await router.navigate('/admin/opportunities')
    await page.getByRole('button', { name: 'Vistas guardadas (1)' }).click()
    await page.getByRole('button', { name: 'Alertas Cusco', exact: true }).click()
    await expect.element(page.getByRole('button', { name: 'Estado: Publicada ×' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Depto: Cusco ×' })).toBeVisible()
    await expect.element(page.getByLabelText('Buscar en esta página')).toHaveValue('Taller')
    await expect.element(page.getByRole('button', { name: 'Con denuncias' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Ordenar' }).click()
    await expect.element(page.getByRole('button', { name: 'Fecha de cierre' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('permite eliminar una vista y no la recupera al volver', async () => {
    const { router } = await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: '+ Vista guardada' }).click()
    await page.getByLabelText('Nombre de la vista').fill('Mi filtro')
    await page.getByRole('button', { name: 'Guardar vista' }).click()
    await page.getByRole('button', { name: 'Vistas guardadas (1)' }).click()
    await page.getByRole('button', { name: 'Eliminar vista Mi filtro' }).click()
    await expect.element(page.getByRole('button', { name: 'Vistas guardadas (1)' })).not.toBeInTheDocument()
    await router.navigate('/otra-ruta')
    await router.navigate('/admin/opportunities')
    await expect.element(page.getByRole('button', { name: 'Vistas guardadas (1)' })).not.toBeInTheDocument()
  })

  it('recupera la vista guardada con el formato anterior', async () => {
    localStorage.setItem('admin-opportunity-view', JSON.stringify({ status: 'published', view: 'reported', sort: 'endDate' }))
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: 'Vistas guardadas (1)' }).click()
    await expect.element(page.getByRole('button', { name: 'Mi vista', exact: true })).toBeVisible()
  })

  it('informa cuando el navegador impide guardar la vista', async () => {
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: '+ Vista guardada' }).click()
    await page.getByLabelText('Nombre de la vista').fill('Sin espacio')
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage unavailable') })
    try {
      await page.getByRole('button', { name: 'Guardar vista' }).click()
      await expect.element(page.getByRole('alert')).toHaveTextContent('No se pudo guardar la vista')
      await expect.element(page.getByRole('button', { name: 'Vistas guardadas (1)' })).not.toBeInTheDocument()
    } finally {
      setItem.mockRestore()
    }
  })

  it('da de baja una convocatoria seleccionada desde la barra de acciones', async () => {
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('checkbox', { name: 'Seleccionar Taller de lectura' }).click()
    await page.getByRole('button', { name: 'Cambiar estado' }).click()
    await expect.element(page.getByRole('button', { name: 'Dar de baja…' })).toBeVisible()
    await page.getByRole('button', { name: 'Dar de baja', exact: true }).click()
    await page.getByLabelText('Motivo de la baja (lo verá el gestor)').fill('Cobro indebido')
    await page.getByRole('button', { name: 'Confirmar bajas' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('1 convocatoria dada de baja')
    expect(backend.opportunity('opp-1')?.removal).toMatchObject({ origin: 'admin', reason: 'Cobro indebido' })
  })

  it('pagina la tabla y conserva el filtro de estado', async () => {
    worker.use(http.get(`${API_URL}/admin/opportunities`, ({ request }) => {
      const url = new URL(request.url)
      const current = Number(url.searchParams.get('page') ?? 1)
      const size = Number(url.searchParams.get('pageSize') ?? 20)
      const items = Array.from({ length: 21 }, (_, index) => ({ id: `opp-${index + 1}`, title: `Taller ${index + 1}`, status: 'published', organization: { id: 'org-1', name: 'Techo Perú' }, endDate: '2026-11-30', category: null, removal: null }))
      return HttpResponse.json({ items: url.searchParams.get('status') === 'removed' ? [] : items.slice((current - 1) * size, current * size), total: url.searchParams.get('status') === 'removed' ? 0 : items.length, page: current, pageSize: size })
    }))
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: 'Filtros' }).click()
    await page.getByRole('menuitemradio', { name: 'Publicada' }).click()
    await page.getByRole('button', { name: 'Página siguiente' }).click()
    await expect.element(page.getByText('Taller 21')).toBeVisible()
    await expect.element(page.getByRole('navigation', { name: 'Paginación' })).toHaveTextContent('21–21 de 21')
  })

  it('Baja directa: da de baja con motivo y muestra el motivo en la fila', async () => {
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: 'Dar de baja Taller de lectura' }).click()
    await page.getByLabelText('Motivo de la baja (lo verá el gestor)').fill('Pide dinero a los voluntarios')
    await page.getByRole('button', { name: 'Confirmar baja' }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('"Taller de lectura" fue dada de baja')
    await expect.element(page.getByText('Baja directa: Pide dinero a los voluntarios')).toBeVisible()
    expect(backend.opportunity('opp-1')).toMatchObject({ status: 'removed', removal: { origin: 'admin' } })
  })

  it('muestra el diálogo de la bandera dentro de la pantalla aun con una tabla larga', async () => {
    await page.viewport(1440, 500)
    worker.use(http.get(`${API_URL}/admin/opportunities`, ({ request }) => {
      const items = Array.from({ length: 20 }, (_, index) => ({ id: `opp-${index + 1}`, title: `Taller ${index + 1}`, status: 'published', organization: { id: 'org-1', name: 'Techo Perú' }, endDate: '2026-11-30', category: null, removal: null }))
      return HttpResponse.json({ items, total: items.length, page: 1, pageSize: Number(new URL(request.url).searchParams.get('pageSize') ?? 20) })
    }))
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await page.getByRole('button', { name: 'Dar de baja Taller 1', exact: true }).click()
    await expect.element(page.getByRole('dialog', { name: 'Dar de baja convocatoria' })).toBeVisible()
    const dialog = document.querySelector('[role="dialog"]')!.getBoundingClientRect()
    expect(dialog.top).toBeGreaterThanOrEqual(0)
    expect(dialog.bottom).toBeLessThanOrEqual(window.innerHeight)
    await page.getByRole('button', { name: 'Cancelar' }).click()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  })

  it('ofrece la navegación al detalle desde el título y la acción de vista', async () => {
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities', routes: [{ path: '/admin/opportunities/:id', element: <AdminConvocatoriaDetailPage /> }] })
    await page.getByRole('link', { name: 'Taller de lectura', exact: true }).click()
    await expect.element(page.getByRole('heading', { level: 1, name: 'Taller de lectura' })).toBeVisible()
    await expect.element(page.getByRole('heading', { name: 'Datos de la convocatoria' })).toBeVisible()
    await page.getByRole('link', { name: 'Volver a convocatorias' }).click()
    await expect.element(page.getByRole('link', { name: 'Ver detalle de Taller de lectura' })).toHaveAttribute('href', '/admin/opportunities/opp-1')
  })
})

describe('Skeletons del panel de administración', () => {
  it('muestra la estructura de la tabla mientras carga y la reemplaza con datos', async () => {
    let release!: () => void
    const pending = new Promise<void>((resolve) => { release = resolve })
    worker.use(http.get(`${API_URL}/admin/opportunities`, async () => {
      await pending
      return HttpResponse.json({ items: [backend.opportunity('opp-1')], total: 1, page: 1, pageSize: 20 })
    }))
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await expect.element(page.getByRole('status', { name: 'Cargando convocatorias…' })).toBeVisible()
    expect(document.querySelectorAll('.admin-skeleton').length).toBeGreaterThan(10)
    release()
    await expect.element(page.getByRole('link', { name: 'Taller de lectura', exact: true })).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando convocatorias…' })).not.toBeInTheDocument()
  })

  it('muestra lista y detalle de usuarios mientras llegan los datos', async () => {
    let release!: () => void
    const pending = new Promise<void>((resolve) => { release = resolve })
    worker.use(http.get(`${API_URL}/admin/users`, async () => {
      await pending
      return HttpResponse.json({ items: [backend.user('ana@correo.com')], total: 1, page: 1, pageSize: 10 })
    }))
    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await expect.element(page.getByRole('status', { name: 'Cargando usuarios…' })).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando detalle de usuario…' })).toBeVisible()
    release()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Ana Torres' })).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando usuarios…' })).not.toBeInTheDocument()
  })

  it('muestra lista y detalle de organizaciones durante la carga', async () => {
    let release!: () => void
    const pending = new Promise<void>((resolve) => { release = resolve })
    worker.use(http.get(`${API_URL}/admin/organizations`, async () => {
      await pending
      return HttpResponse.json({ items: [backend.organization('Techo Perú')], total: 1, page: 1, pageSize: 10 })
    }))
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await expect.element(page.getByRole('status', { name: 'Cargando organizaciones…' })).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando detalle de organización…' })).toBeVisible()
    release()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Techo Perú' })).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando organizaciones…' })).not.toBeInTheDocument()
  })

  it('reemplaza el skeleton de denuncias por la bandeja', async () => {
    let release!: () => void
    const pending = new Promise<void>((resolve) => { release = resolve })
    worker.use(http.get(`${API_URL}/admin/reports`, async () => {
      await pending
      return HttpResponse.json(backend.pendingReports())
    }))
    await renderRoute(<AdminDenunciasPage />, { path: '/admin/reports' })
    await expect.element(page.getByRole('status', { name: 'Cargando denuncias…' })).toBeVisible()
    release()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Taller de lectura' })).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando denuncias…' })).not.toBeInTheDocument()
  })

  it('muestra el skeleton del detalle y lo retira al fallar la petición', async () => {
    let release!: () => void
    const pending = new Promise<void>((resolve) => { release = resolve })
    worker.use(http.get(`${API_URL}/admin/opportunities/:id`, async () => {
      await pending
      return HttpResponse.json({ code: 'NOT_FOUND', message: 'No encontrada' }, { status: 404 })
    }))
    await renderRoute(<AdminConvocatoriaDetailPage />, { path: '/admin/opportunities/:id', initialEntry: '/admin/opportunities/opp-1' })
    await expect.element(page.getByRole('status', { name: 'Cargando convocatoria…' })).toBeVisible()
    release()
    await expect.element(page.getByRole('alert')).toBeVisible()
    await expect.element(page.getByRole('status', { name: 'Cargando convocatoria…' })).not.toBeInTheDocument()
  })
})

describe('Distribución del panel de administración', () => {
  it('mantiene la tabla de convocatorias alineada a la barra lateral en escritorio', async () => {
    await page.viewport(1440, 900)
    await renderRoute(<AdminConvocatoriasPage />, { path: '/admin/opportunities' })
    await expect.element(page.getByRole('link', { name: 'Taller de lectura', exact: true })).toBeVisible()
    const sidebar = document.querySelector('[data-testid="admin-sidebar"]')!.getBoundingClientRect()
    const table = document.querySelector('table')!.getBoundingClientRect()
    const header = document.querySelector('main header')!.getBoundingClientRect()
    expect(sidebar.right).toBeLessThanOrEqual(table.left + 1)
    expect(table.left).toBeGreaterThanOrEqual(header.left)
  })
  it('mantiene barra lateral, lista y detalle de usuario sin superposición', async () => {
    await page.viewport(1147, 900)
    worker.use(http.get(`${API_URL}/admin/users`, () => HttpResponse.json({
      items: [{ id: 'u-1', email: 'usuario-con-un-correo-extraordinariamente-largo@organizacion-ejemplo.oportunext.pe', displayName: null, role: 'volunteer', isActive: true, organization: null, createdAt: '2026-10-12T15:00:00.000Z' }],
      total: 1, page: 1, pageSize: 10,
    })))
    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await expect.element(page.getByTestId('admin-activity-card')).toBeVisible()
    const sidebar = document.querySelector('[data-testid="admin-sidebar"]')!.getBoundingClientRect()
    const list = document.querySelector('[data-testid="admin-users-list"]')!.getBoundingClientRect()
    const detail = document.querySelector('[data-testid="admin-users-detail"]')!.getBoundingClientRect()
    const account = document.querySelector('[data-testid="admin-account-card"]')!.getBoundingClientRect()
    const activity = document.querySelector('[data-testid="admin-activity-card"]')!.getBoundingClientRect()
    expect(sidebar.right).toBeLessThanOrEqual(list.left + 1)
    expect(list.right).toBeLessThanOrEqual(detail.left + 1)
    expect(account.right).toBeLessThanOrEqual(activity.left + 1)
    expect(Math.abs(account.top - activity.top)).toBeLessThan(2)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
  })

  it('presenta métricas y tarjetas de organización en dos columnas', async () => {
    await page.viewport(1440, 900)
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await expect.element(page.getByText('postulaciones recibidas')).toBeVisible()
    const list = document.querySelector('[data-testid="admin-organizations-list"]')!.getBoundingClientRect()
    const detail = document.querySelector('[data-testid="admin-organizations-detail"]')!.getBoundingClientRect()
    expect(list.right).toBeLessThanOrEqual(detail.left + 1)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
  })

  it('mantiene el formulario de alta dentro de la lista de organizaciones', async () => {
    await page.viewport(1440, 900)
    await renderRoute(<AdminOrganizacionesPage />, { path: '/admin/organizations' })
    await page.getByRole('button', { name: '+ Alta' }).click()

    const list = document.querySelector('[data-testid="admin-organizations-list"]')!.getBoundingClientRect()
    const detail = document.querySelector('[data-testid="admin-organizations-detail"]')!.getBoundingClientRect()
    const fields = ['name', 'managerFirstName', 'managerLastName', 'managerEmail']
    for (const name of fields) {
      const field = document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!.getBoundingClientRect()
      expect(field.width).toBeGreaterThan(0)
      expect(field.left).toBeGreaterThanOrEqual(list.left)
      expect(field.right).toBeLessThanOrEqual(list.right + 1)
    }
    expect(list.right).toBeLessThanOrEqual(detail.left + 1)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
  })

  it('apila la navegación, lista y detalle en móvil sin desplazar la página lateralmente', async () => {
    await page.viewport(390, 844)
    await renderRoute(<AdminUsuariosPage />, { path: '/admin/users' })
    await expect.element(page.getByTestId('admin-activity-card')).toBeVisible()
    const sidebar = document.querySelector('[data-testid="admin-sidebar"]')!.getBoundingClientRect()
    const list = document.querySelector('[data-testid="admin-users-list"]')!.getBoundingClientRect()
    const detail = document.querySelector('[data-testid="admin-users-detail"]')!.getBoundingClientRect()
    expect(sidebar.bottom).toBeLessThanOrEqual(list.top + 1)
    expect(list.bottom).toBeLessThanOrEqual(detail.top + 1)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
  })
})

describe('Panel de administración: áreas', () => {
  const item = (id: string, title: string, fields: string[], confidence: number | null, source = 'fundacion-carolina') => ({
    id: `${id}0000000-0000-4000-8000-000000000000`.slice(0, 36),
    title,
    institution: 'Fundación Carolina (España)',
    source,
    officialUrl: `https://www.fundacioncarolina.es/${id}`,
    fields,
    confidence,
    modelVersion: confidence === null ? 'rules-v1' : 'fields-v1',
    classifiedAt: '2026-12-10T19:51:00.000Z',
  })

  function areasBackend(items: ReturnType<typeof item>[]) {
    const saved: { id: string; fields: string[] }[] = []
    worker.use(
      http.get(`${API_URL}/admin/opportunities/field-review`, () =>
        HttpResponse.json({ items, total: items.length, page: 1, pageSize: 20 }),
      ),
      http.put(`${API_URL}/admin/opportunities/:id/fields`, async ({ params, request }) => {
        saved.push({ id: String(params.id), ...((await request.json()) as { fields: string[] }) })
        return new HttpResponse(null, { status: 204 })
      }),
    )
    return saved
  }

  const row = (title: string) => page.getByRole('row').filter({ hasText: title })

  it('muestra la cola como tabla: fuente, sugerencia, confianza y versión del modelo', async () => {
    areasBackend([
      item('a1', 'Convocatoria 2026', [], 0.17),
      item('a2', 'Study Scholarships - Architecture', ['engineering'], null, 'daad'),
    ])
    await renderRoute(<AdminAreasPage />, { path: '/admin/areas' })

    await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent('2 pendientes')
    await expect.element(page.getByText('Modelo fields-v1')).toBeVisible()
    await expect.element(row('Convocatoria 2026')).toHaveTextContent('Fundación Carolina')
    await expect.element(row('Convocatoria 2026')).toHaveTextContent('Sin área')
    await expect.element(row('Convocatoria 2026')).toHaveTextContent('0,17')
    await expect.element(row('Study Scholarships')).toHaveTextContent('DAAD')
    await expect.element(row('Study Scholarships')).toHaveTextContent('Reglas')
    await expect.element(page.getByRole('combobox', { name: 'Área de Study Scholarships - Architecture', exact: true })).toHaveValue('engineering')
    await expect.element(page.getByText('Lo que guardes aquí queda fijo.', { exact: false })).toBeVisible()
    expect(page.getByText(item('a1', '', [], 0).id.slice(0, 8)).elements()).toHaveLength(0)
  })

  it('guarda dos áreas y quita la fila', async () => {
    const saved = areasBackend([item('a1', 'Gerontología', [], 0.3)])
    await renderRoute(<AdminAreasPage />, { path: '/admin/areas' })

    await page.getByRole('combobox', { name: 'Área de Gerontología', exact: true }).selectOptions('medical_sciences')
    await page.getByRole('button', { name: '+ 2.ª área' }).click()
    await page.getByRole('combobox', { name: 'Segunda área de Gerontología' }).selectOptions('social_sciences')
    await page.getByRole('button', { name: 'Guardar', exact: true }).click()

    await expect.element(page.getByRole('status')).toHaveTextContent('Área guardada')
    expect(saved).toEqual([{ id: item('a1', '', [], 0).id, fields: ['medical_sciences', 'social_sciences'] }])
    await expect.element(page.getByText('No hay áreas por revisar.')).toBeVisible()
  })

  it('la segunda área no ofrece la primera ni «Abierta a todas», y con «Abierta a todas» no hay segunda', async () => {
    areasBackend([item('a1', 'Gerontología', ['medical_sciences', 'social_sciences'], 0.4)])
    await renderRoute(<AdminAreasPage />, { path: '/admin/areas' })

    const second = page.getByRole('combobox', { name: 'Segunda área de Gerontología' })
    await expect.element(second).toHaveValue('social_sciences')
    const options = second.getByRole('option').elements().map((option) => option.getAttribute('value'))
    expect(options).not.toContain('medical_sciences')
    expect(options).not.toContain('any_field')

    await page.getByRole('combobox', { name: 'Área de Gerontología', exact: true }).selectOptions('any_field')
    expect(page.getByRole('combobox', { name: 'Segunda área de Gerontología' }).elements()).toHaveLength(0)
    expect(page.getByRole('button', { name: '+ 2.ª área' }).elements()).toHaveLength(0)
  })

  it('cola vacía: lo dice', async () => {
    areasBackend([])
    await renderRoute(<AdminAreasPage />, { path: '/admin/areas' })
    await expect.element(page.getByText('No hay áreas por revisar.')).toBeVisible()
  })
})
