# Tasks

## 1. Base del proyecto (Iteración 0)

- [ ] 1.1 Instalar Vitest con `@vitest/browser-playwright` (Chromium, sin interfaz), `vitest-browser-react` y MSW; agregar el script `test` y un paso de pruebas en `.github/workflows/ci.yml`, y verificar con una prueba de humo que corre en CI
- [ ] 1.2 Instalar Steiger con `@feature-sliced/steiger-plugin`; agregar el script `lint:fsd` y su paso en CI, y verificar que pasa sobre la estructura inicial
- [ ] 1.3 Instalar React Router, React Hook Form y Zod; crear las capas FSD (`app`, `pages`, `widgets`, `features`, `entities`, `shared`) con el alias `@/`
- [ ] 1.4 Plugin de Vite con `apply: 'build'` que agrega a `index.html` la política de seguridad de contenido y `Referrer-Policy: no-referrer` mediante `<meta>` solo en el build de producción, y verificar que `npm run dev` mantiene la recarga en vivo y que `npm run build` genera el `index.html` con ambas etiquetas

## 2. Shared y entidad de sesión

- [ ] 2.1 `shared/api`: cliente sobre `fetch` configurable con `configureApi` (renovar ante 401, un solo reintento, aviso de sesión expirada), y verificar con tests unitarios "Token expirado durante una sesión activa" y "Renovación fallida". **Datos:** tokens y respuestas vienen del backend; el cliente no persiste nada
- [ ] 2.2 `shared/lib/cross-tab`: lock (`navigator.locks`) y aviso entre pestañas (evento `storage`) genéricos, que `entities/session` usa para serializar la renovación y propagar el cierre de sesión, y verificar con tests "Dos pestañas con el token expirado" y "Cerrar sesión en una pestaña". **Datos:** estado local del navegador
- [ ] 2.3 `entities/session`: store de sesión (usuario, rol, organización, estado) y refresh token en `localStorage`, reemplazado en cada renovación, y verificar con test unitario que todo se limpia al cerrar sesión. **Datos:** usuario, rol y organización vienen del backend (`GET /auth/me`); access token en memoria; refresh token en `localStorage`

## 3. Páginas (con tests de componente: Vitest Browser Mode + MSW)

- [ ] 3.1 `pages/register`: formulario con política de contraseña y texto y versión del consentimiento, y verificar "Registro exitoso", "Correo ya registrado" y "Contraseña que no cumple la política". **Datos:** el formulario es estado local; la versión del consentimiento viene de `shared/config`; la creación de la cuenta la confirma el backend
- [ ] 3.2 `pages/login`: formulario e inicio por rol, y verificar "Login exitoso", "Credenciales inválidas o cuenta desactivada", "Demasiados intentos" (429) y "Servicio no disponible". **Datos:** tokens, rol y organización vienen del backend; lo escrito en el formulario es estado local
- [ ] 3.3 `pages/set-password`: quita el token de la URL al abrirse, y verificar "Definir contraseña con enlace vigente", "Enlace vencido o ya usado" y "Token fuera de la barra de direcciones". **Datos:** el token viene del enlace; la validez la decide el backend
- [ ] 3.4 `pages/reset-password` (solicitud y nueva contraseña): quita el token de la URL al abrirse, y verificar "Solicitar recuperación", "Nueva contraseña con enlace vigente" y "Enlace de recuperación vencido o ya usado". **Datos:** igual que 3.3

## 4. Feature, widget y app

- [ ] 4.1 `features/logout`, y verificar "Logout exitoso" y "Logout sin respuesta del backend". **Datos:** limpia el estado local aunque el backend no responda
- [ ] 4.2 `widgets/role-menu`, y verificar "Menú de voluntario", "Menú de gestor" y "Menú de administrador". **Datos:** el rol viene de `entities/session`
- [ ] 4.3 `app/routes`: rutas, guardas, inicio por rol, destino posterior al login solo interno y restauración de la sesión con `GET /auth/me`, y verificar "Ruta protegida sin sesión", "Ruta de otro rol", "Destino externo", "Recarga con sesión vigente" y "Recarga con sesión vencida"

## 5. Verificación de extremo a extremo (integración con MSW)

- [ ] 5.1 Registro → login → navegación según el rol → logout, y verificar que pasa en CI
- [ ] 5.2 El access token expira durante una sesión → renovación con un nuevo refresh token → la petición original se completa, y verificar que pasa en CI

## Workflow follow-up

- Mantener los handlers de MSW alineados con el contrato de `identidad` (registro sin tokens, rotación, `GET /auth/me`, 401, 403 y 429).
- Archivar el change una vez revisado e implementado.
- Depende de que `identidad` esté implementado en `oportunext-backend`, o al menos de que su contrato de API esté estable, para integrar de verdad.
