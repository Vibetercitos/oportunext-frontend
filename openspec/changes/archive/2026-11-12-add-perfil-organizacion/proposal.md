# Proposal

## Why

`mvp1-alcance-y-flujos.md` (F15) agrega que el gestor complete el perfil de su organización y que el voluntario pueda verlo antes de postular. Hoy no hay ninguna pantalla para esto — la organización solo existe como nombre en el panel de admin.

## What Changes

- El gestor edita el perfil de su organización: descripción, rubro, ubicación, logo, galería de imágenes y redes sociales — todo opcional, sin bloquear la publicación de convocatorias.
- El voluntario ve el perfil de una organización (los campos que el gestor haya completado, más la lista de sus convocatorias publicadas), accesible desde el detalle de una convocatoria.

## Capabilities

### New Capabilities
- `perfil-organizacion`: edición del perfil por el gestor y vista de lectura para el voluntario.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (roles `manager` y `volunteer`). Consume `organizaciones` en `oportunext-backend`.
- La vista de lectura se enlaza desde `busqueda-convocatorias` (detalle de convocatoria) cuando esa capability se implemente — este change no modifica esa pantalla, solo deja la ruta/página de perfil de organización lista para enlazar.
