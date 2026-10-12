# Tasks

## 1. Shared: cliente API y sesión

- [ ] 1.1 `shared/api`: cliente HTTP base con interceptor de refresh automático (401 → intenta refresh una vez → reintenta o limpia sesión), y verificar con test unitario los casos "refresh exitoso" y "refresh fallido"
- [ ] 1.2 `entities/session`: store de sesión (usuario, rol, estado), persistencia del refresh token en `localStorage`, y verificar con test unitario que el estado se limpia correctamente en logout

## 2. Features de autenticación (con tests de componente)

- [ ] 2.1 `features/registro`: formulario de registro con validación de campos y consentimiento, y verificar con tests de componente "registro exitoso" y "correo ya registrado"
- [ ] 2.2 `features/login`: formulario de login, y verificar con tests de componente "login exitoso" y "credenciales inválidas o cuenta desactivada"
- [ ] 2.3 `features/set-password`: pantalla de definición de contraseña desde enlace, y verificar con tests de componente "definir contraseña con enlace vigente" y "enlace vencido o ya usado"
- [ ] 2.4 `features/forgot-password`: formulario de solicitud + formulario de nueva contraseña, y verificar con tests de componente "solicitar recuperación" y "definir nueva contraseña"
- [ ] 2.5 `features/logout`: acción de cerrar sesión, y verificar con test de componente "logout exitoso"

## 3. Widgets y app

- [ ] 3.1 `widgets/menu-por-rol`: menú que cambia según el rol de la sesión, y verificar con tests de componente "menú de voluntario" y "menú de administrador"
- [ ] 3.2 `app`: guardas de ruta por rol (redirige a login sin sesión, bloquea rutas fuera del rol) e inicialización del refresh al arrancar la app, y verificar con test de integración que una ruta de admin es inaccesible para un voluntario logueado

## 4. Verificación de extremo a extremo

- [ ] 4.1 Test e2e (o de integración con mocks de API): registro → login → navegación según rol → logout, y verificar que pasa en CI
- [ ] 4.2 Test e2e: access token expira durante una sesión activa → se renueva sin interrumpir a la persona, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de que `identidad` esté implementado en `oportunext-backend` (o al menos su contrato de API esté estable) antes de integrar de verdad.
