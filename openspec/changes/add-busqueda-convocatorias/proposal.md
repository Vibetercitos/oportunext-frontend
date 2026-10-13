# Proposal

## Why

Las convocatorias que publican los gestores todavía no llegan a los voluntarios: "Buscar convocatorias", el mapa y el detalle muestran tres convocatorias de ejemplo escritas en el código. El backend ya expone la búsqueda (`convocatorias/busqueda`: texto, filtros, ubicación, "cerca de mí" y detalle), así que falta conectar esas pantallas para trabajar con datos reales.

## What Changes

- "Buscar convocatorias" conectada a `GET /opportunities`: texto, categorías, modalidad, "Cuándo" (franjas horarias), departamento, provincia y distrito, "incluir virtuales" y "cerca de mí" con radio de 5, 10, 25 o 50 km; los filtros viven en la URL.
- "Cerca de mí" pide la ubicación al navegador; sin permiso, usa el distrito del perfil, y si el perfil no tiene uno, explica cómo resolverlo.
- Vista de mapa con OpenStreetMap: los mismos resultados como marcadores del color de su categoría, con resumen y acceso al detalle.
- Detalle conectado a `GET /opportunities/:id`: imágenes, datos, organización, ubicación en el mapa y distancia.
- El formulario del gestor agrega las franjas horarias, obligatorias para publicar.
- El perfil de la organización muestra la categoría de sus convocatorias con su nombre.
- Se retiran el modelo mock de convocatorias y sus componentes.

## Capabilities

### New Capabilities
- `busqueda-convocatorias`: buscar, filtrar, ver en mapa y ver el detalle de convocatorias, para cualquier usuario con sesión.

### Modified Capabilities
- `gestion-convocatorias`: las franjas horarias pasan a formar parte del formulario.

## Impact

- **Frontend**: `pages/buscar-convocatorias`, `pages/convocatoria-detalle`, `shared/ui/map` (varios marcadores y radio), `entities/convocatoria` (tipos de la búsqueda y tarjeta), `features/publicar-convocatoria` (franjas).
- Consume `convocatorias/busqueda` y `ubicaciones` de `oportunext-backend` (contrato en `openspec/changes/add-convocatorias-busqueda/design.md`).
- Fuera de este change: postular (`postulaciones`, Alwin), denunciar (cuando exista `moderacion` en el backend) y guardar convocatorias. Sus botones se muestran deshabilitados.
