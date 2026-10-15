# Proposal

## Why

Cierra el ciclo del voluntario: encontrar una convocatoria (`busqueda-convocatorias`) no sirve si no puede postular y seguir el estado de su postulación. Es el lado voluntario de la Iteración 2 ("Ubicación y postulación").

## What Changes

- Botón "Postular" desde el detalle de una convocatoria, con confirmación.
- "Mis postulaciones": lista con estado, título, organización y categoría de cada convocatoria, enlazada a su detalle.
- Retirar una postulación propia mientras está *enviada* o *en revisión*.

## Capabilities

### New Capabilities
- `postulaciones`: postular, ver "Mis postulaciones" y retirar, para el voluntario.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `voluntario`), `perfil-voluntario` (perfil completo) y `busqueda-convocatorias` (el botón "Postular" vive en su pantalla de detalle).
- Consume: `postulaciones` en `oportunext-backend`.
