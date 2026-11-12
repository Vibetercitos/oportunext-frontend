# Tasks

> Datos: `isComplete` y `missingFields` vienen del backend (`GET /perfil`); el porcentaje del indicador se calcula en el cliente a partir de `missingFields`.

## 1. Modelo e indicador (con tests de componentes)

- [x] 1.1 Quitar `profilePhoto` de `MissingProfileField` y de `missingProfileLabels` en `pages/perfil/model/profile.ts`; verificar con `npx tsc -b --noEmit`
- [x] 1.2 En `ProfileCompleteness.tsx`, calcular el porcentaje sobre la cantidad de etiquetas de `missingProfileLabels` en lugar del 12 fijo; verificar con `npx tsc -b --noEmit`
- [x] 1.3 Actualizar `test/msw/profile-backend.ts` (comentario y regla) para que la foto no cuente en la completitud; verificar con `npm test`
- [x] 1.4 Agregar a `perfil.test.tsx` el caso "Perfil completo sin foto": con todos los campos requeridos y sin foto, la página muestra "¡Listo para postular!" y 100 %; verificar con `npm test`

## 2. Verificación

- [x] 2.1 Correr `npm run lint`, `npx tsc -b --noEmit`, `npm run lint:fsd`, `npm test` y `npm run build` sin errores

## Workflow follow-up

- Implementar junto con el change hermano `update-perfil-foto-opcional` de oportunext-backend.
- Archivar el change una vez revisado e implementado.
