# Proposal

## Why

El registro solo pide correo y contraseña, y el administrador da de alta al gestor solo con su correo. Los nombres aparecen recién en "Mi perfil", así que los gestores nunca tienen nombre y el panel de administración muestra solo correos. El change hermano `update-identidad-nombres` de oportunext-backend pasa los nombres a la cuenta; este change es su lado en la SPA (plan de corrección, C6, en `oportunext-arquitectura/docs/investigacion/plan-correccion-datos.md`).

## What Changes

- **Registro:** campos *Nombres* y *Apellidos*, obligatorios, antes del correo.
- **Alta de organización (panel):** *Nombres del gestor* y *Apellidos del gestor*, obligatorios.
- **Completar el nombre:** si la sesión llega con `needsName: true` (cuentas creadas antes de este cambio), las rutas protegidas muestran primero un formulario corto para completar el nombre (`PATCH /auth/me`) y después siguen a la pantalla pedida.
- **Contrato:** `SessionUser` suma `firstName`, `lastName` y `needsName`. Se tratan como opcionales: contra el backend actual no llegan y la aplicación sigue igual.
- **Perfil:** sin cambios en esta etapa. El formulario sigue enviando nombres y apellidos en `PUT /perfil`, que el backend nuevo usa para renombrar la cuenta y el actual sigue exigiendo.

## Capabilities

### New Capabilities

### Modified Capabilities
- `autenticacion`: el registro pide nombres y apellidos; se agrega completar el nombre de la cuenta.
- `panel-admin`: el alta pide los nombres del gestor.

## Impact

- `pages/register` (formulario y API), `pages/admin-panel` (formulario de alta y API).
- `entities/session`: `updateSessionUser` para reflejar el nombre nuevo.
- Nuevo `features/complete-name` (formulario y `PATCH /auth/me`), usado por la guarda `RequireSession` en `app/routes`.
- `shared/api/contract.ts` y `shared/lib/validation` (`personNameSchema`, misma regla que el backend: 2 a 80 caracteres sin contar espacios sobrantes).
- MSW: `identity-backend` y `admin-backend` aceptan y devuelven los nombres.
- **Orden de despliegue:** esta SPA se despliega antes que el backend; el backend actual ignora los campos nuevos.
