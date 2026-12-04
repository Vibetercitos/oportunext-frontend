# Tasks

## 1. Contrato y sesión

- [x] 1.1 `SessionUser` con `firstName`, `lastName` y `needsName` opcionales; `personNameSchema` en `shared/lib/validation`
- [x] 1.2 `updateSessionUser` en `entities/session`

## 2. Pantallas

- [x] 2.1 Registro con Nombres y Apellidos; prueba del cuerpo enviado y de los nombres incompletos
- [x] 2.2 Alta de organización con los nombres del gestor; prueba del cuerpo enviado
- [x] 2.3 `features/complete-name` y guarda en `RequireSession`; prueba de una cuenta sin nombre que lo completa y llega a la pantalla pedida

## 3. Verificación

- [x] 3.1 MSW con nombres; `npm run lint`, `npm run typecheck`, `npm run build` y `npm test` en verde
