# Tasks

> Implementación (F14): siguiendo *pages first*, los tipos, el cliente API y las acciones viven en `pages/admin-panel` (`model/admin.ts`, `api/admin-api.ts`, `ui/`) en lugar de `entities/*` y `features/*`, porque solo los usa el panel; se extraen si otra página los necesita. Las pruebas de componente están en `ui/admin-panel.test.tsx` con el fake `test/msw/admin-backend.ts`. La baja directa usa `PATCH /admin/opportunities/:id/removal`; denuncias usa `GET /admin/reports` y `PATCH /admin/reports/:id/resolve`.

## 1. Entidades

- [x] 1.1 `entities/organizacion`: tipos y cliente API (listar, activar/desactivar, alta)
- [x] 1.2 `entities/usuario-admin`: tipos y cliente API (listar, activar/desactivar)
- [x] 1.3 `entities/denuncia`: tipos y cliente API (listar pendientes, resolver)

## 2. Features (con tests de componente)

- [x] 2.1 `features/alta-organizacion`: formulario de organización + gestor, y verificar con test de componente "alta exitosa"
- [x] 2.2 `features/gestionar-organizacion`: activar/desactivar, y verificar con test de componente "desactivar una organización"
- [x] 2.3 `features/gestionar-convocatoria-admin`: baja directa con motivo (reutiliza `entities/convocatoria`), y verificar con test de componente "baja directa"
- [x] 2.4 `features/gestionar-usuario`: activar/desactivar, y verificar con test de componente "desactivar un usuario"
- [x] 2.5 `features/resolver-denuncia`: desestimar/confirmar, y verificar con test de componente "resolver una denuncia"
- [x] 2.6 Conectar el registro de auditoría del detalle de usuario a `GET /admin/users/:id/audit` y verificar paginación y estado vacío (implementados con "Ver más" y mensaje vacío; la prueba de componente cubre el listado, no la paginación)

## 3. Widget y páginas

- [x] 3.1 `widgets/shell-panel-admin`: layout y navegación entre las 4 secciones
- [x] 3.2 `pages/admin-organizaciones`, `pages/admin-convocatorias`, `pages/admin-usuarios`, `pages/admin-denuncias`: cada una compone su entidad + features correspondientes
- [x] 3.3 Guarda de ruta: el panel y sus 4 páginas solo accesibles con rol `administrador`, y verificar con test de integración "acceso de otro rol"

## 4. Verificación de extremo a extremo

- [ ] 4.1 Test e2e (o de integración con mocks de API): dar de alta una organización → desactivarla → ya no aparece activa en la lista, y verificar que pasa en CI
- [ ] 4.2 Test e2e: resolver una denuncia confirmándola → desaparece de la bandeja de pendientes, y verificar que pasa en CI

> Los flujos 4.1 y 4.2 ya tienen pruebas de integración con MSW que pasan localmente. Quedan abiertos hasta comprobarlos en CI.

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion` (frontend) y de `identidad`, `moderacion` (backend) con contrato de API estable.
