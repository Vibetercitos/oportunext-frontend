# Proposal

## Why

El backend deja de exigir la foto de perfil para considerar completo el perfil (change `update-perfil-foto-opcional` de oportunext-backend), porque hoy la subida de imágenes no funciona en el entorno desplegado y bloquea todas las postulaciones. El frontend calcula el porcentaje de completitud sobre 12 campos fijos que incluyen la foto, así que mostraría un porcentaje equivocado.

## What Changes

- El porcentaje de completitud se calcula sobre los campos que el backend puede informar como faltantes (11, sin la foto), derivado de la lista de etiquetas en lugar de un número fijo.
- `profilePhoto` deja de ser un campo faltante posible en el modelo y en sus etiquetas.
- El mock de MSW del backend de perfiles sigue la nueva regla: un perfil sin foto puede estar completo.
- La foto se sigue pudiendo subir, reemplazar y mostrar; no cambia la UI de imágenes.

## Capabilities

### New Capabilities

### Modified Capabilities

Ninguna. El requisito "Indicador de perfil completo" de `perfil-voluntario` ya dice que la aplicación muestra la completitud según lo que informe el backend, así que no cambia. El change declara `skip_specs: true`.

## Impact

- `pages/perfil`: `model/profile.ts` (tipo de campos faltantes y etiquetas) y `ui/ProfileCompleteness.tsx` (porcentaje).
- `test/msw/profile-backend.ts`: regla de completitud del mock.
- Depende del change hermano del backend; sin él, un perfil sin foto seguiría llegando incompleto (el indicador lo mostraría bien, solo que el backend no lo daría por completo).
