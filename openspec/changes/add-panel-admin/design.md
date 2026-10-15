# Design

## Context

Depende de `autenticacion` (rol `administrador`). Consume `identidad` (usuarios), `organizaciones` (alta, listado, activar/desactivar) y `moderacion` (convocatorias, denuncias) de `oportunext-backend` — tres capabilities de backend detrás de una sola vista de frontend.

## Goals / Non-Goals

**Goals:**
- Que las 4 secciones compartan el mismo layout/shell aunque consuman APIs de 2 capabilities distintas del backend.

**Non-Goals:**
- Dashboard de métricas (MVP 2).

## Decisions

### Ubicación en FSD
- `entities/organizacion`, `entities/usuario-admin` (vista admin de usuarios), `entities/denuncia`: un modelo por tipo de dato, cada uno con su cliente API apuntando a la capability de backend que le corresponde.
- `features/alta-organizacion`, `features/gestionar-organizacion` (activar/desactivar), `features/gestionar-convocatoria-admin` (baja directa), `features/gestionar-usuario` (activar/desactivar), `features/resolver-denuncia`.
- `widgets/shell-panel-admin`: el layout compartido (navegación entre las 4 secciones).
- `pages/admin-organizaciones`, `pages/admin-convocatorias`, `pages/admin-usuarios`, `pages/admin-denuncias`.

### Una página por sección, no una sola página con pestañas
Cada sección (organizaciones, convocatorias, usuarios, denuncias) es su propia ruta/página, con `widgets/shell-panel-admin` dando la navegación entre ellas.

**Por qué:** son 4 listas con acciones independientes entre sí — una sola página con todo cargado de entrada sería más pesada sin necesidad, y las rutas separadas permiten enlazar directo a una sección (ej. un enlace a "Denuncias" desde una notificación futura).

### Reutiliza `entities/convocatoria` de `busqueda-convocatorias`/`gestion-convocatorias` para la vista admin de convocatorias
`entities/convocatoria` ya existe (de otra capability); la vista admin solo agrega las acciones propias (baja directa), no un modelo nuevo.

**Por qué:** es la misma convocatoria, solo con otro conjunto de acciones disponibles según el rol — duplicar el modelo sería la misma inconsistencia que se evitó en `gestion-convocatorias`.

### Registro de auditoría del usuario
El detalle de usuario consume `GET /admin/users/:id/audit?page&pageSize` y presenta fecha, actor, acción, recurso y resultado. Se adapta el bloque de auditoría del mock actual. Los metadatos visibles son solo los permitidos por el contrato del backend; la UI no muestra secretos, URLs firmadas ni contenido de CV.

## Riesgos / Trade-offs

- **[Riesgo]** El panel consume 3 capabilities de backend distintas (`identidad`, `organizaciones` y `moderacion`); si una cambia su contrato sin avisar, rompe una sección sin afectar a las otras → **[Mitigación]** aceptado — es justamente la ventaja de tenerlas separadas por capability en vez de una sola "admin API" monolítica, el radio de impacto queda acotado a la sección correspondiente.
