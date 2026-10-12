# Proposal

## Why

Ningún otro flujo del frontend (perfil, búsqueda, postulación, gestión, panel de admin) se puede usar sin que la persona esté identificada y vea solo lo que su rol permite. Consume los endpoints de la capability `identidad` de `oportunext-backend`.

## What Changes

- Formulario de registro de voluntario (correo, contraseña, consentimiento de datos).
- Formulario de login para los 3 roles.
- Navegación/menú que cambia según el rol de la sesión activa.
- Pantalla de "set password" (enlace de un solo uso) para cuentas de gestor/administrador creadas por el admin.
- Flujo de "olvidé mi contraseña": solicitar enlace y definir nueva contraseña.
- Renovación de sesión transparente (refresh token) sin interrumpir a la persona; si falla, la redirige a login.
- Logout.

## Capabilities

### New Capabilities
- `autenticacion`: registro, login, set password, forgot password, sesión (refresh/logout) y navegación por rol.

### Modified Capabilities
(ninguna — primera capability del frontend)

## Impact

- **Frontend**: nuevo flujo base del que dependen todas las demás pantallas (necesitan saber el rol de la sesión).
- Consume: `identidad` en `oportunext-backend` (login, registro, set-password, forgot-password, refresh, logout).
