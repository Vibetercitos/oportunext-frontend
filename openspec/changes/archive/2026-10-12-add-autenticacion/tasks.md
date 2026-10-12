# Tasks

## 1. Base del proyecto (Iteración 0)

- [x] 1.1 Instalar Vitest con `@vitest/browser-playwright` (Chromium, sin interfaz), `vitest-browser-react` y MSW; agregar el script `test` y un paso de pruebas en `.github/workflows/ci.yml`, y verificar con una prueba de humo que corre en CI
- [x] 1.2 Instalar Steiger con `@feature-sliced/steiger-plugin`; agregar el script `lint:fsd` y su paso en CI, y verificar que pasa sobre la estructura inicial
- [x] 1.3 Instalar React Router, React Hook Form y Zod; crear las capas FSD (`app`, `pages`, `widgets`, `features`, `entities`, `shared`) con el alias `@/`
- [x] 1.4 Plugin de Vite con `apply: 'build'` que agrega a `index.html` la política de seguridad de contenido y `Referrer-Policy: no-referrer` mediante `<meta>` solo en el build de producción, y verificar que `npm run dev` mantiene la recarga en vivo y que `npm run build` genera el `index.html` con ambas etiquetas

## 2. Shared y entidad de sesión

- [x] 2.1 `shared/api`: cliente sobre `fetch` configurable con `configureApi` (renovar ante 401 salvo en los endpoints públicos de `/auth/*`, un solo reintento, aviso de sesión expirada) y lectura de los errores del contrato (`code`, `fields` y `Retry-After`), y verificar con tests unitarios "Token expirado durante una sesión activa", "Renovación fallida" y que un 401 del login no dispara la renovación. **Datos:** tokens y respuestas vienen del backend; el cliente no persiste nada
- [x] 2.2 `shared/lib/cross-tab`: lock (`navigator.locks`) y aviso entre pestañas (evento `storage`) genéricos, que `entities/session` usa para serializar la renovación y propagar el cierre de sesión, y verificar con tests "Dos pestañas con el token expirado" y "Cerrar sesión en una pestaña". **Datos:** estado local del navegador
- [x] 2.3 `entities/session`: store de sesión (usuario, rol, organización, estado) y refresh token en `localStorage`, reemplazado en cada renovación, y verificar con test unitario que todo se limpia al cerrar sesión. **Datos:** usuario, rol y organización vienen del backend (`GET /auth/me`); access token en memoria; refresh token en `localStorage`

## 3. Páginas (con tests de componente: Vitest Browser Mode + MSW)

- [x] 3.1 `pages/register`: formulario con política de contraseña y texto y versión del consentimiento, y verificar "Registro exitoso", "Correo ya registrado", "Contraseña que no cumple la política" (incluido el límite de 72 bytes) y "Texto del consentimiento desactualizado". **Datos:** el formulario es estado local; la versión del consentimiento viene de `shared/config`; la creación de la cuenta la confirma el backend
- [x] 3.2 `pages/login`: formulario e inicio por rol, y verificar "Login exitoso", "Credenciales inválidas o cuenta desactivada", "Demasiados intentos" (429) y "Servicio no disponible". **Datos:** tokens, rol y organización vienen del backend; lo escrito en el formulario es estado local
- [x] 3.3 `pages/set-password` (con `features/password-link`): lee el token del fragmento, lo quita de la URL y lo comprueba con `POST /auth/verify-link` antes de mostrar el formulario, y verificar "Definir contraseña con enlace vigente", "Enlace vencido o ya usado" y "Token fuera de la barra de direcciones". **Datos:** el token viene del enlace; la validez la decide el backend
- [x] 3.4 `pages/reset-password` (solicitud y nueva contraseña): igual que 3.3 para el enlace de recuperación, y verificar "Solicitar recuperación", "Demasiados intentos al pedir la recuperación", "Nueva contraseña con enlace vigente" y "Enlace de recuperación vencido o ya usado". **Datos:** igual que 3.3

## 4. Feature, widget y app

- [x] 4.1 Cierre de sesión en `widgets/role-menu`: envía el refresh token a `POST /auth/logout` sin pasar por la renovación, y verificar "Logout exitoso" y "Logout sin respuesta del backend". **Datos:** limpia el estado local aunque el backend no responda
- [x] 4.2 `widgets/role-menu`, y verificar "Menú de voluntario", "Menú de gestor" y "Menú de administrador". **Datos:** el rol viene de `entities/session`
- [x] 4.3 `app/routes`: rutas, guardas, inicio por rol, destino posterior al login solo interno y restauración de la sesión con `GET /auth/me`, y verificar "Ruta protegida sin sesión", "Ruta de otro rol", "Destino externo", "Recarga con sesión vigente" y "Recarga con sesión vencida"

## 5. Verificación de extremo a extremo (integración con MSW)

- [x] 5.1 Registro → login → navegación según el rol → logout, y verificar que pasa en CI
- [x] 5.2 El access token expira durante una sesión → renovación con un nuevo refresh token → la petición original se completa, y verificar que pasa en CI

## 6. Diseño visual (design system del MVP 1)

- [x] 6.1 Cargar las fuentes del design system (Gabarito y Figtree) con `@fontsource`, servidas por el propio sitio para respetar la política de seguridad de contenido, y verificar en el build que la página no pide recursos a otros dominios
- [x] 6.2 `shared/ui`: `AuthLayout` (pantalla dividida del mock: panel oscuro con los arcos de colores y el formulario; una sola columna en móvil), `AuthTabs` y `Logo`, y alertas y casillas con los tokens del design system; verificar con test de componente que el panel decorativo queda oculto para lectores de pantalla
- [x] 6.3 Login y registro con el diseño "Crear cuenta / Iniciar sesión": selector entre ambas pantallas, textos y botones del mock y el texto del consentimiento desplegable junto a la casilla; verificar que las pruebas de 3.1 y 3.2 siguen pasando y agregar "cambiar entre crear cuenta e iniciar sesión"
- [x] 6.4 Definir contraseña, solicitar recuperación y nueva contraseña con el mismo diseño, y verificar que las pruebas de 3.3, 3.4 y del grupo 5 siguen pasando

## Workflow follow-up

- Mantener los handlers de MSW alineados con la tabla "Contrato de la API" del `design.md` de `add-identidad-auth` en `oportunext-backend`.
- Archivar el change una vez revisado e implementado.
- Depende de que `identidad` esté implementado en `oportunext-backend`, o al menos de que su contrato de API esté estable, para integrar de verdad.
