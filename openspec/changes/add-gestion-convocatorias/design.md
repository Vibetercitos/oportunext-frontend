# Design

## Context

Depende de `autenticacion` (rol `manager`; la organización viene en la sesión). Consume la API de `convocatorias/publicacion` y `ubicaciones` del backend; su contrato está en `oportunext-backend/openspec/changes/add-convocatorias-publicacion/design.md` («Contrato de la API»). La interfaz sigue los mocks "Nueva convocatoria" y "Mis convocatorias" del design system (`docs/design-system`), que hoy existen como páginas mock.

## Goals / Non-Goals

**Goals:**
- Conectar los mocks sin cambiar su diseño, y agregar la sección de ubicación que el mock no dibuja, con el mismo patrón de secciones numeradas.
- Un solo componente de mapa en `shared/ui`, que reutilice después `busqueda-convocatorias`.
- Respetar las políticas de uso de OpenStreetMap: atribución visible, origen enviado al pedir mosaicos y geocodificación solo a pedido.

**Non-Goals:**
- Búsqueda, mapa de convocatorias y detalle público (`busqueda-convocatorias`).
- Conteo de postulantes en "Mis convocatorias" (`revision-postulantes`).
- Eliminar o duplicar convocatorias, y reabrir una cerrada.

## Decisions

### Ubicación en FSD
- `entities/convocatoria`: tipos del contrato de la API (`Opportunity`, `OpportunityStatus`, etc.) y `OpportunityStatusBadge` (borrador, publicada, cerrada, dada de baja). El modelo mock (`CONVOCATORIAS_MOCK`) se queda mientras `busqueda-convocatorias` siga en mock.
- `entities/categoria`: mapeo de la categoría de la API (`education`, `environment`…) a la clave del design system (`educacion`, `ambiente`…) para reutilizar `CATEGORY_META`.
- `features/publicar-convocatoria`: formulario (React Hook Form + Zod), vista previa, API de convocatorias (crear, editar, publicar, leer la propia) y lectura de los errores `fields` del backend en cada campo.
- `pages/gestor-convocatoria-nueva` (crear y editar): compone el formulario con `LocationPicker` (departamento, provincia y distrito, dirección, botón "Ubicar" y mapa con marcador arrastrable) y `OpportunityImages` (imagen principal y galería: firma → subida a Cloudinary → confirmación, y quitar), que viven en la página porque solo ella los usa.
- `pages/gestor-convocatorias` (lista).
- `shared/ui/map`: `MapView` sobre `react-leaflet`, con mosaicos de OpenStreetMap y marcador opcional arrastrable; `shared/ui/section-header`: el título numerado de las secciones del mock.

**Por qué:** "pages first" (ADR-006): la API de convocatorias la usan las dos páginas, así que vive en la feature del formulario; la ubicación y las imágenes solo las usa la página de crear y editar, así que viven en ella (Steiger rechaza un slice con una sola referencia). El mapa es genérico (un punto sobre un mapa) y no sabe de convocatorias, así que va en `shared`. El formulario recibe la ubicación y las imágenes como *slots* que la página llena.

### Borrador primero
"Guardar borrador" y "Publicar" crean primero la convocatoria con `POST /opportunities` y luego la editan con `PATCH`. Las imágenes necesitan una convocatoria existente: si el gestor sube una imagen antes de guardar, se crea el borrador con lo escrito (como mínimo el título) y la página pasa a la ruta de edición `/manager/opportunities/:id/edit`. "Publicar" guarda los cambios y llama a `POST /opportunities/:id/publish`.

**Por qué:** es el flujo del backend; así nunca se pierden imágenes ni datos escritos. **Alternativa descartada:** subir las imágenes al final; el gestor no las vería en la vista previa y una subida fallida haría fallar la publicación.

### Validación en dos niveles
El formulario valida formato y longitud con Zod (mismos límites que el backend) y muestra los errores `fields` que devuelve la API en el campo correspondiente (`location.coordinates` en el mapa, `endDate` en la fecha de cierre). Las reglas de publicación (campos obligatorios, fechas, ubicación) las decide el backend.

**Por qué:** una sola fuente de verdad para las reglas de negocio; el cliente solo evita viajes inútiles.

### Mapa con Leaflet y OpenStreetMap
- `leaflet` 1.9.4 y `react-leaflet` 5.0.0 (compatible con React 19). La hoja de estilos de Leaflet se importa en el bundle, sin estilos en línea en el HTML; Leaflet posiciona con `element.style`, que la política de seguridad permite.
- Mosaicos `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, configurables con `VITE_MAP_TILE_URL`, con la atribución "© OpenStreetMap" visible.
- El marcador es un `divIcon` con clases de Tailwind (sin imágenes de Leaflet), del color de la categoría elegida.
- Sin dirección encontrada, el mapa se centra en el punto central del distrito (de `GET /locations/provinces/:code/districts`) y el gestor coloca el marcador con un clic o arrastrándolo.

### Imágenes directas a Cloudinary
`POST /opportunities/:id/images/upload-signature` devuelve `uploadUrl` y los campos firmados; el navegador envía un `multipart/form-data` con esos campos y el archivo a Cloudinary, y confirma con `POST /opportunities/:id/images` y el `public_id` que respondió Cloudinary. Antes de pedir la firma, el navegador rechaza archivos que no sean JPG, PNG o WebP o que pesen más de 5 MB.

### Política de seguridad del build
`img-src` agrega `https://tile.openstreetmap.org` (o el origen de `VITE_MAP_TILE_URL`) y `https://res.cloudinary.com`; `connect-src` agrega `https://api.cloudinary.com`. `Referrer-Policy` pasa de `no-referrer` a `strict-origin-when-cross-origin`: la política de mosaicos de OpenStreetMap exige el encabezado `Referer`, y los enlaces con token (`#token=`) no lo exponen porque el fragmento nunca se envía y el modo estricto solo manda el origen a otros dominios.

## Datos

- **Del backend:** convocatorias, estados (`closed` calculado por el backend), imágenes (URL de entrega), nombres del distrito, departamentos, provincias y distritos con su punto central, resultado de "Ubicar" y errores de validación.
- **Estado local:** lo escrito en el formulario hasta guardar, la posición del marcador antes de guardar y el progreso de las subidas.

## Riesgos / Trade-offs

- **[Riesgo]** OpenStreetMap limita el uso de sus mosaicos → **[Mitigación]** tráfico bajo del piloto; `VITE_MAP_TILE_URL` permite cambiar de proveedor sin código.
- **[Riesgo]** Los tests no deben pedir mosaicos reales → **[Mitigación]** MSW responde a las peticiones de mosaicos con una imagen vacía y a la subida a Cloudinary con un `public_id` falso.
- **[Riesgo]** Cambiar `Referrer-Policy` afecta a todo el sitio → **[Mitigación]** `strict-origin-when-cross-origin` solo envía el origen fuera del sitio; los tokens viajan en el fragmento.
