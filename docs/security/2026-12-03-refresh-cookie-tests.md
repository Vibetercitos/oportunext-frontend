# Pruebas de sesión del navegador

Rama: `security/refresh-cookie`. El frontend ya no guarda el refresh token en `localStorage`: solo persiste `oportunext.session=1` como pista visual. El backend y su cookie siguen siendo la fuente de verdad. El token de acceso permanece en memoria.

| Caso | Prueba | Criterio |
| --- | --- | --- |
| Login | `src/app/auth-flows.test.tsx` y `session.test.ts` | Abre sesión sin escribir refresh token en localStorage |
| Renovación | `session.test.ts`, `auth-flows.test.tsx` | `credentials: include`, encabezado de modo cookie, cuerpo vacío; llamada original reintentada |
| Dos pestañas | `session.test.ts` | Una renovación por pestaña y bloqueo entre pestañas durante la rotación |
| Recarga | `session.test.ts`, `routes.test.tsx` | Marcador + cookie válida restauran; cookie revocada limpia sesión |
| API caída | `session.test.ts` | Conserva el marcador y muestra estado unavailable |
| Logout | `RoleMenu.test.tsx` | Revoca cookie, limpia marcador y navega al login |
| Migración antigua | `session.test.ts` | Convierte el token antiguo a cookie y lo borra de localStorage |
| Regresión | `npm run build`, `npm run lint`, `npm run lint:fsd`, `npm test` | Todo el frontend pasa |

El backend simulado en MSW guarda los refresh tokens de prueba de forma interna y registra modo/credenciales/cuerpo de cada petición. Los tests comprueban que el token no aparece en el cuerpo del refresh ordinario. No se adjunta una captura de DevTools porque revelaría la cookie; las aserciones automáticas son la evidencia apropiada. Las capturas existentes de navegación bajo `src/app/__screenshots__/` sirven para comparar la interfaz, que no se modifica aquí.

Ejecución local: build, lint y reglas FSD pasaron; `npm test` aprobó 34 archivos y 220 pruebas de navegador. `npm audit --omit=dev --audit-level=high` sigue en 0 vulnerabilidades de producción.
