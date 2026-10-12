# Design

## Context

Consume `identidad` de `oportunext-backend`. Es la base de la que depende el resto de las capabilities (necesitan saber el rol de la sesión). El proyecto usa Feature-Sliced Design v2.1 (ya definido en el C4 de `oportunext-arquitectura`: `app`, `pages`, `widgets`, `features`, `entities`, `shared`).

## Goals / Non-Goals

**Goals:**
- Que ninguna otra capability tenga que reimplementar el manejo de sesión o el refresh de tokens.
- Minimizar la superficie de robo de tokens vía XSS, dentro de lo razonable para un SPA sin SSR.

**Non-Goals:**
- Login social / OAuth.
- Recordar sesión entre distintos dispositivos más allá de lo que ya cubre el refresh token del backend.

## Decisions

### Ubicación en FSD
- `entities/session`: modelo de sesión (usuario, rol, estado de autenticación), store en memoria.
- `features/login`, `features/registro`, `features/set-password`, `features/forgot-password`, `features/logout`: cada flujo como su propia feature.
- `widgets/menu-por-rol`: el menú/navegación que cambia según el rol.
- `app`: guardas de ruta por rol (redirige a login si no hay sesión, redirige si el rol no tiene acceso a esa ruta), inicialización del refresh de sesión al arrancar.
- `shared/api`: cliente HTTP con el interceptor de refresh automático.

### Access token en memoria, refresh token en `localStorage`
El access token vive solo en una variable de estado de la app (se pierde al recargar la página, se vuelve a pedir con el refresh token). El refresh token se guarda en `localStorage` para sobrevivir una recarga de página.

**Por qué:** guardar el access token en `localStorage` lo expone a cualquier XSS sin límite de tiempo útil; en memoria, un XSS solo lo obtiene mientras la pestaña esté abierta y el token dura 15 min. El refresh token sí necesita sobrevivir un refresh de página (si no, cada F5 obligaría a loguearse de nuevo) — queda en `localStorage` aceptando el trade-off de XSS, mitigado por la revocación ya existente en el backend (logout, desactivación de cuenta, reset de contraseña).

**Alternativa descartada:** refresh token en cookie `httpOnly`. Es más seguro (inaccesible a JS), pero requeriría que el backend lo setee como cookie en vez de devolverlo en el body de la respuesta — cambio que no está en el spec de `identidad` del backend tal como quedó escrito. Se deja como mejora futura si el proyecto necesita ese nivel de hardening.

### Interceptor de cliente HTTP para el refresh automático
El cliente HTTP (`shared/api`) intercepta cualquier respuesta 401, intenta un refresh una sola vez, reintenta la petición original si tiene éxito, y si falla limpia la sesión y redirige a login.

**Por qué:** evita que cada feature tenga que manejar manualmente la expiración del access token — es una preocupación transversal, vive una sola vez en `shared`.

## Riesgos / Trade-offs

- **[Riesgo]** Refresh token en `localStorage` expuesto a XSS → **[Mitigación]** ya documentado arriba; aceptado para el MVP 1, revisar si el proyecto escala a producción con usuarios reales fuera del piloto.
- **[Riesgo]** Varias pestañas abiertas podrían intentar refrescar al mismo tiempo y generar llamadas duplicadas → **[Mitigación]** el interceptor deduplica refrescos en vuelo dentro de la misma pestaña (no entre pestañas, aceptado como límite del MVP 1).
