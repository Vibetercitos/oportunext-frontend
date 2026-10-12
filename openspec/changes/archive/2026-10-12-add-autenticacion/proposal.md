# Proposal

## Why

Ningún otro flujo del frontend (perfil, búsqueda, postulación, gestión, panel de admin) se puede usar sin que la persona esté identificada y vea solo lo que su rol permite. Consume la capability `identidad` de `oportunext-backend`. Además, el repositorio todavía no tiene router, cliente HTTP ni herramientas de pruebas: este change deja esa base lista para el resto.

## What Changes

- Base del proyecto: router, formularios con validación, pruebas de componentes en navegador real (Vitest Browser Mode + MSW) y linter de arquitectura (Steiger), con sus pasos en CI.
- Registro de voluntario con política de contraseña y consentimiento con versión; tras registrarse, la persona va al login.
- Login para los 3 roles, con inicio por rol y manejo de errores (credenciales, demasiados intentos, servicio no disponible).
- Navegación y menú según el rol (voluntario, gestor, administrador).
- Rutas protegidas y restauración de la sesión al recargar la página.
- Definición de la primera contraseña y recuperación de contraseña desde enlaces de un solo uso, sin dejar el token en la URL.
- Renovación transparente de la sesión con rotación del refresh token y coordinación entre pestañas.
- Cierre de sesión, también sincronizado entre pestañas.

## Capabilities

### New Capabilities
- `autenticacion`: registro, login, rutas protegidas, restauración y renovación de la sesión, definición y recuperación de contraseña, cierre de sesión y navegación por rol.

### Modified Capabilities
(ninguna — primera capability del frontend)

## Impact

- **Frontend**: base de la que dependen todas las demás capabilities (rol de la sesión, cliente HTTP y herramientas de pruebas).
- **Dependencias nuevas**: React Router, React Hook Form, Zod, Vitest con `@vitest/browser-playwright` y `vitest-browser-react`, MSW, Steiger.
- **CI**: nuevos pasos de pruebas y de Steiger en `ci.yml`.
- **Consume** de `identidad` en `oportunext-backend`: registro (no inicia sesión), login, renovación con rotación (`POST /auth/refresh`), sesión actual (`GET /auth/me`), cierre de sesión, definición y recuperación de contraseña, y respuestas 401, 403 y 429.
