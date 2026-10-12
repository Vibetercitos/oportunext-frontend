# Proposal

## Why

Es la pantalla central del voluntario: validar que encontrar oportunidades por filtros y ubicación funciona mejor que buscarlas en redes sociales es la hipótesis central del MVP 1.

## What Changes

- Lista de convocatorias publicadas y vigentes, con búsqueda por texto y filtros (área, modalidad, horario, fecha).
- Filtro por ubicación (departamento, provincia, distrito) con opción "incluir virtuales".
- "Cerca de mí": pide permiso de ubicación al navegador, si no lo da usa el distrito del perfil; radio seleccionable (5, 10, 25, 50 km).
- Vista de mapa con marcadores, alternable con la vista de lista, manteniendo los mismos filtros.
- Detalle de una convocatoria: toda su información, ubicación en el mapa, distancia, y acceso a postular o denunciar.
- Denunciar una convocatoria desde su detalle, eligiendo un motivo.

## Capabilities

### New Capabilities
- `busqueda-convocatorias`: lista, filtros, mapa, "cerca de mí" y detalle, para el voluntario.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `voluntario`) y de `perfil-voluntario` (distrito usado como referencia cuando no hay permiso del navegador).
- Consume: `convocatorias/busqueda` y `moderacion` (para denunciar) en `oportunext-backend`.
- El botón "Postular" del detalle dispara la capability `postulaciones` (frontend). La revisión de denuncias por el administrador es parte de `panel-admin`, no de esta capability.
