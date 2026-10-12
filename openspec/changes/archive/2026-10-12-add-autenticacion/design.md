# Design

## Context

Ver `proposal.md` (Why). Consume `identidad` de `oportunext-backend`. El repositorio hoy solo tiene el scaffold de Vite: no hay router, cliente HTTP ni herramientas de pruebas, y el CI corre lint, verificación de tipos y build. El proyecto usa Feature-Sliced Design v2.1 "pages first" (ADR-006) y pruebas de componentes en navegador real (ADR-013), con las convenciones de `openspec/config.yaml`.

## Goals / Non-Goals

**Goals:**
- Que ninguna otra capability tenga que reimplementar el manejo de sesión o la renovación de tokens.
- Minimizar la superficie de robo de tokens mediante XSS, dentro de lo razonable para una SPA sin SSR.
- Respetar las capas de FSD de forma verificable con Steiger.

**Non-Goals:**
- Login social / OAuth.
- Refresh token en cookie `httpOnly` (mejora futura; requiere cambiar `identidad`).
- Verificación del correo del voluntario (pospuesta en `identidad`).
- Recordar la sesión entre dispositivos más allá de lo que ya cubre el refresh token.

## Decisions

### Librerías base
- **Router:** React Router, con rutas, guardas y carga inicial de la sesión.
- **Formularios:** React Hook Form con esquemas de Zod, reutilizables cuando exista un contrato compartido con el backend.
- **Cliente HTTP:** un wrapper propio sobre `fetch` en `shared/api`.
- **Pruebas:** Vitest Browser Mode con `@vitest/browser-playwright` (Chromium, sin interfaz en CI), `vitest-browser-react` y MSW (`msw/browser`) para simular la API.
- **Arquitectura:** Steiger con `@feature-sliced/steiger-plugin`.
- **Estilos:** Tailwind CSS v4 con su plugin de Vite; los componentes base (botón, campo de texto, alertas) viven en `shared/ui`.
- **Versiones:** se fijan versiones estables con al menos dos semanas de publicadas (Vitest 4, como el backend, y MSW 2), y Node 24 en `.nvmrc`.

**Por qué:** son las opciones más difundidas en el ecosistema React y no se solapan entre sí. **Alternativas descartadas:** TanStack Router (menos difundido en el equipo), axios (no aporta frente a `fetch` para este uso), jsdom (simula el DOM, contrario al ADR-013) y una librería de componentes como MUI (más pesada y con su propio sistema de estilos).

### Diseño visual
Las pantallas de acceso siguen el artboard "Crear cuenta / Iniciar sesión" del mock y los tokens de `docs/design-system/` (paleta, Gabarito y Figtree, arcos). Donde el mock contradice la spec, manda la spec: la contraseña pide al menos 10 caracteres (el mock dice 8), el texto del consentimiento se puede leer completo en la misma pantalla, en un desplegable junto a la casilla, en vez de un enlace a una política que no existe, y el panel no muestra cifras de convocatorias ni de organizaciones hasta que haya un endpoint que las entregue.

**Por qué:** el diseño no cambia el comportamiento; las reglas del registro (política de contraseña y consentimiento según la Ley N.º 29733) vienen de la spec y del contrato con `identidad`.

### Ubicación en FSD (pages first)
- `pages/login`, `pages/register`, `pages/set-password`, `pages/reset-password` (solicitud y nueva contraseña): cada flujo vive en su página porque solo lo usa esa página.
- `features/password-link`: lee el token del enlace, lo verifica y define la contraseña. Lo usan `pages/set-password` y `pages/reset-password`, que hacen el mismo flujo con distinto tipo de enlace; por eso se extrae en vez de duplicarlo en cada página.
- Cierre de sesión: vive en `widgets/role-menu` (segmentos `api`, `model` y `ui`), porque el menú es su único consumidor; Steiger marca una feature con una sola referencia (`insignificant-slice`). Si otra pantalla lo necesita, se extrae a `features/logout`.
- `entities/session`: modelo y store de la sesión (usuario, rol, organización y estado).
- `widgets/role-menu`: el menú según el rol, con el cierre de sesión, presente en todas las pantallas autenticadas.
- `app/routes`: rutas, guardas, inicio por rol y restauración de la sesión al arrancar.
- `shared/api`: cliente HTTP. `shared/lib/cross-tab`: lock y aviso entre pestañas, genéricos (no conocen la sesión; los usa `entities/session`). `shared/config`: inicio de cada rol y versión del consentimiento.

Los nombres de carpetas, slices, archivos e identificadores van en inglés; los textos de la interfaz, en español (ver `CLAUDE.md`).

**Por qué:** pages first evita features usadas por una sola página, que Steiger marca con `insignificant-slice`.

### Contrato con `identidad`
La fuente de verdad es la tabla "Contrato de la API" del `design.md` de `add-identidad-auth` en `oportunext-backend`; los handlers de MSW la reproducen. Lo que el frontend asume de ese contrato:
- JSON en camelCase, `Authorization: Bearer <accessToken>` y el refresh token en el cuerpo de `POST /auth/refresh` y `POST /auth/logout`.
- El login devuelve `{ accessToken, refreshToken, user }` y `GET /auth/me` devuelve el mismo `user`: `{ id, email, role, organization }`, con `role` igual a `volunteer`, `manager` o `admin`.
- Los errores llegan como `{ statusCode, code, message, fields? }`. La interfaz elige su texto según `code` y nunca muestra `message`. Los `fields` de `VALIDATION_ERROR` se muestran junto a cada campo del formulario.
- Ante 429, el tiempo de espera se lee del encabezado `Retry-After`.
- `POST /auth/logout` responde 204 siempre; el cliente no necesita manejar sus errores.

**Por qué:** backend y frontend se programan en paralelo. Si los mocks no siguen el mismo contrato que la API, el error aparece recién al integrar.

### El cliente HTTP no importa capas superiores
`shared/api` expone `configureApi({ getAccessToken, refreshSession, onSessionExpired })`, y `app` lo configura al arrancar. Ante un 401, el cliente llama a `refreshSession`, reintenta una vez y, si falla, llama a `onSessionExpired`. Los endpoints públicos de `/auth/*` no pasan por esa renovación: un 401 del login significa credenciales inválidas, y uno de `/auth/refresh` significa que la sesión terminó.

**Por qué:** FSD prohíbe que `shared` importe `entities` o `app`. Inyectar las funciones mantiene la regla y deja el comportamiento en un solo lugar.

### Almacenamiento de tokens
El access token vive solo en memoria. El refresh token se guarda en `localStorage` y **se reemplaza en cada renovación**, porque el backend lo rota.

**Por qué:** en memoria, un XSS solo obtiene el access token mientras la pestaña está abierta y por 15 minutos como máximo. El refresh token necesita sobrevivir a una recarga; el riesgo de `localStorage` se mitiga con la rotación del backend, la política de seguridad de contenido y no usar `dangerouslySetInnerHTML`.

**Alternativa descartada por ahora:** cookie `httpOnly`, porque requiere cambiar la spec de `identidad`. Queda como mejora futura.

### Coordinación entre pestañas
La renovación se serializa con `navigator.locks.request('oportunext-session-refresh', ...)`: al obtener el lock, la pestaña lee el refresh token más reciente de `localStorage` (otra pestaña pudo haberlo rotado) y renueva con ese. Como el access token vive en la memoria de cada pestaña, cada una necesita su propia renovación; el lock garantiza que nunca se use un refresh token ya reemplazado. Dentro de una pestaña, varias peticiones con 401 comparten una sola renovación en curso. El cierre de sesión se propaga con el evento `storage` sobre la clave del refresh token.

**Por qué:** sin coordinación, dos pestañas renuevan con el mismo token y la detección de reuso del backend podría revocar la sesión. El margen de 30 segundos del backend cubre los navegadores sin `navigator.locks`.

### Restauración de la sesión
Al arrancar, si hay un refresh token, `app` renueva la sesión y consulta `GET /auth/me` para obtener el rol y la organización. Mientras tanto muestra un estado de carga.

**Por qué:** el cliente no decodifica el JWT; la fuente de verdad de la sesión es el backend.

### Enlaces con token
Los correos del backend enlazan a `/set-password#token=...` y `/reset-password#token=...`. Las páginas leen el token del fragmento (`location.hash`) al abrirse, lo quitan con `history.replaceState` y lo comprueban con `POST /auth/verify-link` antes de mostrar el formulario. El fragmento no viaja al servidor que sirve el frontend, así que el token no queda en sus logs. El build de producción agrega a `index.html` la política de seguridad de contenido y `Referrer-Policy: no-referrer` mediante `<meta>`, con un plugin de Vite que solo se aplica en `build` (`apply: 'build'`). En desarrollo no se agregan: el servidor de Vite inyecta scripts en línea para la recarga en vivo y la política los bloquearía. Esas páginas no cargan scripts de terceros (por ejemplo, mapas).

**Por qué:** un token en la URL queda en el historial y puede filtrarse por el encabezado `Referer` hacia otros sitios.

### Guardas y menú son ayudas de navegación
Las guardas de ruta y el menú ocultan lo que el rol no puede usar, pero la autorización la aplica el backend (ADR-007). El destino posterior al login solo se acepta si es una ruta interna: empieza con `/` y no con `//`.

## Riesgos / Trade-offs

- **[Riesgo]** Refresh token en `localStorage` expuesto a XSS → **[Mitigación]** rotación y detección de reuso en el backend, política de seguridad de contenido y nada de `dangerouslySetInnerHTML`; revisar la cookie `httpOnly` antes de abrir la plataforma fuera del piloto.
- **[Riesgo]** Navegador sin `navigator.locks` → **[Mitigación]** el margen de 30 segundos del backend evita la revocación por renovaciones casi simultáneas.
- **[Riesgo]** La versión del consentimiento de `shared/config` no coincide con la del backend → **[Mitigación]** el backend responde `CONSENT_VERSION_MISMATCH` y la aplicación pide recargar la página; ambas versiones se actualizan en el mismo despliegue.
- **[Riesgo]** El contrato de la API cambia sin aviso → **[Mitigación]** los handlers de MSW reproducen la tabla "Contrato de la API" del backend; se revisan en cada cambio de esa tabla.
