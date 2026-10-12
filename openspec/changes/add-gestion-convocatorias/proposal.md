# Proposal

## Why

Sin forma de publicar convocatorias, no hay nada que los voluntarios puedan encontrar — es la mitad del gestor en la Iteración 1 ("Perfiles y convocatorias").

## What Changes

- Formulario "Nueva convocatoria": título, descripción, requisitos, área, modalidad, horario, fechas, cupos y perfil buscado.
- Si es presencial o híbrida, campo de dirección con geocodificación y confirmación/ajuste del marcador en el mapa antes de publicar.
- "Mis convocatorias": lista de las convocatorias de la organización del gestor, con su estado.
- Ver el motivo cuando una convocatoria propia fue dada de baja (por denuncia o por el administrador).

## Capabilities

### New Capabilities
- `gestion-convocatorias`: publicar convocatorias y ver "Mis convocatorias", para el gestor.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `gestor`).
- Consume: `convocatorias/publicacion` en `oportunext-backend`.
