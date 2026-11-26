# Tasks

> Datos: `GET /recommendations` (rol `volunteer`) responde `{ modelVersion, profileComplete, warnings, items: [{ opportunity, score, reasons, warnings }] }`; `opportunity` tiene la misma forma que un resultado de `GET /opportunities`.

## 1. Datos

- [x] 1.1 `model/recommendation.ts` con los tipos y `api/recommendations-api.ts` con `GET /recommendations`
- [x] 1.2 Handler de MSW en `test/msw/search-backend.ts`, vacío por defecto y configurable por prueba

## 2. Interfaz (con tests de componentes)

- [x] 2.1 `RecommendedOpportunities`: tarjeta de la búsqueda más afinidad, razones y advertencias; aviso con enlace a "Mi perfil"; no se muestra si falla
- [x] 2.2 La página monta la sección solo en la vista de lista y sin filtros
- [x] 2.2b Carrusel de una fila con flechas (sin avance automático), ajuste por tarjeta, barra oculta, difuminado en el borde y puntos de posición
- [x] 2.2c `OpportunityCard` acepta `badge` y contenido extra, para que razones y afinidad vivan dentro de la tarjeta
- [x] 2.3 Tests: ver recomendaciones con razones y advertencias, perfil incompleto, se oculta con filtros, falla sin romper la búsqueda, el carrusel avanza con las flechas

## 3. Verificación

- [x] 3.1 `npm run lint`, `npx tsc -b --noEmit`, `npm run lint:fsd`, `npm test` y `npm run build` sin errores
- [x] 3.2 Prueba en el navegador contra el backend local con los datos de demostración
