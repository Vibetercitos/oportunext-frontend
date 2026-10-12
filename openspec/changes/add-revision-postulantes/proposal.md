# Proposal

## Why

Es el lado gestor del ciclo de postulación: sin poder revisar postulantes y decidir sobre ellos, la organización no puede cumplir su parte de "recibir y responder a sus postulantes en un solo canal".

## What Changes

- Lista de postulantes de una convocatoria propia, con su perfil y CV.
- Cambiar el estado de una postulación: *en revisión*, *aceptada* o *rechazada*.

## Capabilities

### New Capabilities
- `revision-postulantes`: ver postulantes y cambiar el estado de sus postulaciones, para el gestor.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `gestor`) y `gestion-convocatorias` (se accede desde una convocatoria propia).
- Consume: `postulaciones` en `oportunext-backend`.
