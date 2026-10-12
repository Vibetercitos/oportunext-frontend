# Proposal

## Why

Sin forma de publicar convocatorias, no hay nada que los voluntarios puedan encontrar: es la mitad del gestor en la Iteración 1 ("Perfiles y convocatorias"). El backend ya expone `convocatorias/publicacion` (borradores, publicación, imágenes en Cloudinary, geocodificación con Nominatim y división territorial del INEI), y las pantallas "Nueva convocatoria" y "Mis convocatorias" existen como mock del design system.

## What Changes

- "Nueva convocatoria" conectada a la API: título, descripción, requisitos, categoría (con su color), habilidades deseadas, modalidad, horario, fechas y cupos, con vista previa en vivo, "Guardar borrador" y "Publicar".
- Imágenes: una principal y hasta 6 de galería, subidas por el navegador directamente a Cloudinary con la firma que entrega el backend.
- Ubicación de las convocatorias presenciales o híbridas: departamento, provincia y distrito del INEI, dirección, botón "Ubicar" (sin autocompletado) y mapa de OpenStreetMap (Leaflet) con el marcador arrastrable.
- Editar un borrador o una convocatoria publicada; las cerradas o dadas de baja ya no se editan.
- "Mis convocatorias" conectada a la API, con el estado de cada convocatoria y el motivo cuando fue dada de baja.
- Política de seguridad: se permiten las imágenes de los mosaicos de OpenStreetMap y de Cloudinary, la subida a Cloudinary, y `Referrer-Policy` pasa a `strict-origin-when-cross-origin` porque la política de mosaicos de OpenStreetMap exige el origen.

## Capabilities

### New Capabilities
- `gestion-convocatorias`: preparar, publicar y editar convocatorias, y ver "Mis convocatorias", para el gestor.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `manager` y su organización). Nuevas dependencias `leaflet` 1.9.4 y `react-leaflet` 5.0.0. Conecta los mocks `pages/gestor-convocatoria-nueva` y `pages/gestor-convocatorias`.
- Consume `convocatorias/publicacion` y `ubicaciones` de `oportunext-backend` (contrato en `openspec/changes/add-convocatorias-publicacion/design.md`), Cloudinary (ADR-017) y los mosaicos de OpenStreetMap (ADR-015).
- Sin conteo de postulantes en "Mis convocatorias": lo agrega `revision-postulantes` cuando `postulaciones` lo exponga.
