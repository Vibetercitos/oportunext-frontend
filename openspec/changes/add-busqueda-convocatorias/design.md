# Design

## Context

Consume `GET /opportunities` y `GET /opportunities/:id` del backend (`convocatorias/busqueda`) y las listas de la división territorial (`ubicaciones`). La interfaz sigue los mocks "Descubrir / Buscar (mapa)" y "Detalle de convocatoria", que hoy existen como páginas con datos de ejemplo.

## Goals / Non-Goals

**Goals:**
- Conectar los mocks sin cambiar su diseño.
- Filtros en la URL, para volver atrás desde el detalle sin perderlos y para compartir una búsqueda.
- Un solo componente de mapa (`shared/ui/map`) para el gestor, la búsqueda y el detalle.

**Non-Goals:**
- Postular, denunciar y guardar convocatorias (otros changes).
- Matching o "recomendada para ti" (MVP 2): la primera tarjeta destacada es solo la más reciente o la más cercana.

## Decisions

### Ubicación en FSD ("pages first")
- `entities/convocatoria`: tipos de la búsqueda (`OpportunitySummary`, `OpportunityDetail`, `SearchResult`), nombres de las franjas horarias y `OpportunityCard` (la tarjeta del mock, sobre el modelo de la API). Se retiran `CONVOCATORIAS_MOCK`, `ConvocatoriaCard` y `EstadoConvocatoriaBadge`, que ya nadie usa.
- `pages/buscar-convocatorias`: filtros, "cerca de mí", lista y mapa, con su API (`searchApi`) y la lectura de los filtros desde la URL. Solo esta página los usa.
- `pages/convocatoria-detalle`: el detalle, con su API.
- `shared/ui/map`: `MapView` suma varios marcadores (`points`) con selección y un círculo opcional (el radio de "cerca de mí").
- `features/publicar-convocatoria`: agrega las franjas al formulario y a la vista previa.

### Filtros en la URL
Los parámetros de la página son los del contrato (`q`, `category`, `modality`, `timeSlot`, `department`, `province`, `district`, `includeRemote`, `radiusKm`, `view`), más `near=on` para "cerca de mí". La ubicación del navegador no va a la URL: se pide cada vez que se activa "cerca de mí" y vive solo en memoria.

### "Cerca de mí"
Al activarlo, la página pide `navigator.geolocation.getCurrentPosition` (tiempo máximo de 10 s). Con permiso, busca con `near=here`, `lat` y `lng`; sin permiso o si falla, con `near=profile`. Si el backend responde `PROFILE_LOCATION_MISSING`, la página explica que puede compartir su ubicación o completar el distrito de su perfil, con un enlace a "Mi perfil". Por defecto está apagado, para no pedir permisos al abrir la página.

### Mapa
La vista de mapa usa la misma consulta (hasta 100 resultados). Los marcadores son del color de la categoría y llevan el número de la lista; al elegir uno se marca en la lista y se muestra su resumen con acceso al detalle. Con "cerca de mí", el mapa muestra el punto de referencia y el círculo del radio. Las convocatorias virtuales no tienen marcador y se cuentan aparte.

### Detalle y distancia
El enlace al detalle lleva el punto de referencia de la búsqueda (estado de navegación); si no hay, el detalle pide la distancia desde el distrito del perfil (`near=profile`), que nunca falla en el detalle. "Abrir en mapas" enlaza a OpenStreetMap en otra pestaña.

## Datos

- **Del backend:** convocatorias visibles, distancia, punto de referencia, departamentos, provincias y distritos.
- **Estado local:** filtros (en la URL), ubicación del navegador (solo en memoria), vista lista o mapa y marcador elegido.

## Riesgos / Trade-offs

- **[Riesgo]** El navegador puede tardar o no responder al pedir la ubicación → **[Mitigación]** tiempo máximo de 10 s y paso automático al distrito del perfil.
- **[Riesgo]** Con muchas convocatorias, el mapa muestra solo 100 → **[Mitigación]** suficiente para el piloto; el texto indica cuántas hay en total.
