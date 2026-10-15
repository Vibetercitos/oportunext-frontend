# Tasks

## 1. Entidades

- [ ] 1.1 `entities/organizacion`: tipos y cliente API (listar, activar/desactivar, alta)
- [ ] 1.2 `entities/usuario-admin`: tipos y cliente API (listar, activar/desactivar)
- [ ] 1.3 `entities/denuncia`: tipos y cliente API (listar pendientes, resolver)

## 2. Features (con tests de componente)

- [ ] 2.1 `features/alta-organizacion`: formulario de organización + gestor, y verificar con test de componente "alta exitosa"
- [ ] 2.2 `features/gestionar-organizacion`: activar/desactivar, y verificar con test de componente "desactivar una organización"
- [ ] 2.3 `features/gestionar-convocatoria-admin`: baja directa con motivo (reutiliza `entities/convocatoria`), y verificar con test de componente "baja directa"
- [ ] 2.4 `features/gestionar-usuario`: activar/desactivar, y verificar con test de componente "desactivar un usuario"
- [ ] 2.5 `features/resolver-denuncia`: desestimar/confirmar, y verificar con test de componente "resolver una denuncia"
- [ ] 2.6 Conectar el registro de auditoría del detalle de usuario a `GET /admin/users/:id/audit` y verificar paginación y estado vacío

## 3. Widget y páginas

- [ ] 3.1 `widgets/shell-panel-admin`: layout y navegación entre las 4 secciones
- [ ] 3.2 `pages/admin-organizaciones`, `pages/admin-convocatorias`, `pages/admin-usuarios`, `pages/admin-denuncias`: cada una compone su entidad + features correspondientes
- [ ] 3.3 Guarda de ruta: el panel y sus 4 páginas solo accesibles con rol `administrador`, y verificar con test de integración "acceso de otro rol"

## 4. Verificación de extremo a extremo

- [ ] 4.1 Test e2e (o de integración con mocks de API): dar de alta una organización → desactivarla → ya no aparece activa en la lista, y verificar que pasa en CI
- [ ] 4.2 Test e2e: resolver una denuncia confirmándola → desaparece de la bandeja de pendientes, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion` (frontend) y de `identidad`, `moderacion` (backend) con contrato de API estable.
