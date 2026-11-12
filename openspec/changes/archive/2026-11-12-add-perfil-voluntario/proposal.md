# Proposal

## Why

El voluntario necesita completar su perfil antes de poder postular (capability `perfiles` del backend lo exige). Es la pantalla "Mi perfil" de la Iteración 1.

## What Changes

- Formulario de perfil: habilidades, intereses, experiencia, disponibilidad horaria, modalidad preferida y ubicación aproximada (departamento, provincia, distrito).
- Subida de CV en PDF (opcional), con reemplazo del archivo ya subido.
- Indicador de estado "perfil completo" / "perfil incompleto", según el gate que define el backend (ubicación + disponibilidad + modalidad).
- Edición de cualquier dato del perfil después de creado.

## Capabilities

### New Capabilities
- `perfil-voluntario`: pantalla "Mi perfil" — formulario, CV y estado de completitud.

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `voluntario`).
- Consume: `perfiles` en `oportunext-backend`.
- Bloquea la pantalla de postulación si el perfil está incompleto (capability `postulaciones` del frontend).
