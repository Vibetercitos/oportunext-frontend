# Design

## Context

Depende de `autenticacion` y `perfil-voluntario` (distrito de referencia). Consume `convocatorias/busqueda` y `moderacion` (denunciar) de `oportunext-backend`. El proveedor de mapas todavía no está elegido (`mvp1-alcance-y-flujos.md`, sección 6) — este design no lo fija.

## Goals / Non-Goals

**Goals:**
- Que cambiar de proveedor de mapas no obligue a reescribir la lógica de filtros/estado de búsqueda.
- Que lista y mapa compartan exactamente el mismo estado de filtros (el spec lo exige explícitamente).

**Non-Goals:**
- Elegir la librería de mapas (Google Maps JS SDK, Mapbox GL, Leaflet+OSM) — depende del proveedor que se elija a nivel de proyecto.

## Decisions

### Ubicación en FSD
- `entities/convocatoria`: modelo, tipos, API de búsqueda y detalle.
- `features/buscar-convocatorias`: texto + filtros (área, modalidad, horario, fecha).
- `features/filtro-ubicacion`: departamento/provincia/distrito + incluir virtuales.
- `features/cerca-de-mi`: permiso de geolocalización, radio, fallback a distrito del perfil.
- `features/denunciar-convocatoria`: el modal/formulario de denuncia.
- `widgets/mapa-convocatorias`: el componente de mapa en sí, aislado para poder cambiar de librería sin tocar el resto.
- `pages/buscar-convocatorias`: compone lista, mapa y filtros.
- `pages/detalle-convocatoria`.

### Estado de filtros centralizado en la página, lista y mapa son vistas del mismo estado
Un único store/estado de filtros en `pages/buscar-convocatorias` (o un hook compartido), que alimenta tanto la vista de lista como la de mapa. Cambiar de vista no dispara una nueva búsqueda ni resetea filtros.

**Por qué:** es un requirement explícito del spec ("mantiene los mismos filtros" al alternar). Si cada vista tuviera su propio estado, sincronizarlas sería el doble de trabajo y una fuente directa de bugs de desincronización.

### Widget de mapa aislado detrás de una interfaz propia (no una librería específica en el resto del código)
`widgets/mapa-convocatorias` expone una API propia (`<MapaConvocatorias resultados={...} onMarkerClick={...} />`) que internamente usa la librería elegida.

**Por qué:** mismo criterio que el puerto de geocodificación en el backend — el proveedor de mapas es una decisión pendiente; aislar la librería en un solo widget evita que el resto del código (filtros, lista, detalle) dependa de la API específica de Google Maps/Mapbox/Leaflet.

## Riesgos / Trade-offs

- **[Riesgo]** El navegador niega el permiso de geolocalización silenciosamente en algunos casos (ej. política de organización) → **[Mitigación]** ya cubierto por el spec: cae al distrito del perfil automáticamente, sin bloquear "cerca de mí".
