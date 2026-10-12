# Design

## Context

Depende de `autenticacion` (rol `gestor`). Consume `convocatorias/publicacion` de `oportunext-backend`. Reutiliza el widget de mapa de `busqueda-convocatorias` para la confirmación del marcador (mismo proveedor, mismo componente).

## Goals / Non-Goals

**Goals:**
- Reutilizar `widgets/mapa-convocatorias` para la confirmación del marcador en vez de duplicar integración con la librería de mapas.

**Non-Goals:**
- Edición de convocatorias ya cerradas/vencidas (el spec solo cubre publicar y ver, no reabrir).

## Decisions

### Ubicación en FSD
- `entities/convocatoria`: se reutiliza la misma entidad de `busqueda-convocatorias` (mismo modelo de datos, solo cambian las acciones disponibles según el rol).
- `features/publicar-convocatoria`: el formulario de alta.
- `features/confirmar-ubicacion`: geocodificar + ajustar marcador, usando `widgets/mapa-convocatorias` en modo edición (con marcador arrastrable).
- `pages/nueva-convocatoria`, `pages/mis-convocatorias`.

### El widget de mapa se extiende con un modo "edición" en vez de crear uno nuevo
`widgets/mapa-convocatorias` recibe una prop `modo: "lectura" | "edicion"`; en edición permite arrastrar el marcador y expone `onMarkerMove`.

**Por qué:** evita dos integraciones separadas con la librería de mapas (una para buscar, otra para publicar) — es el mismo problema (mostrar un punto en un mapa), solo cambia si es interactivo.

## Riesgos / Trade-offs

- **[Riesgo]** Acoplar `gestion-convocatorias` a un widget que vive conceptualmente en `busqueda-convocatorias` crea una dependencia cruzada entre capabilities de frontend → **[Mitigación]** el widget se ubica en `shared/widgets` o `widgets/mapa-convocatorias` como una unidad compartida de FSD, no dentro del árbol de una capability específica — cualquier feature puede importarlo sin crear una dependencia capability-a-capability.
