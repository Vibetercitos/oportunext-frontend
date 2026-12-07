# Auditoría de dependencias (npm audit) — 2026-12-07

Rama: `chore/auditoria-y-correcciones`. Resultado: **8 vulnerabilidades (4 moderate, 4 high) → 0**.

Ninguna llegaba a producción: todas vivían en tooling de desarrollo (tests, linters) y nada se incluye en el bundle de la SPA.

## Hallazgos y correcciones

### 1. `zod` < 4.6.6 (high) — dentro de `steiger` 0.6.0

- **Qué:** agotamiento de memoria validando colecciones sobredimensionadas ([GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)). La copia vulnerable era la `zod` **v3.25.76** anidada en `steiger`; la `zod` de la aplicación (`^4.6.7`) nunca fue vulnerable.
- **Riesgo real:** bajo — steiger valida su propio config, no input no confiable.
- **Corrección:** `steiger` 0.6.0 → `^0.10.0` (depende de `zod ^4.6.7`) y `@feature-sliced/steiger-plugin` `^0.7.0` → `^0.8.2` (la versión que trae steiger 0.10, para evitar dos copias).
- **Nota:** un `overrides` de npm forzando zod 4 dentro de steiger 0.6 **no** era viable: su código usa la API de zod v3.

### 2. Pila `vitest` / `@vitest/mocker` / `@vitest/browser*` ≤ 4.1.11 (moderate)

- **Qué:** inyección de código vía registro de mocks sin autenticar ([GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8)) y bypass de la allowlist por barras invertidas en Windows ([GHSA-xp26-3454-mjgp](https://github.com/advisories/GHSA-xp26-3454-mjgp)).
- **Riesgo real:** bajo — explota solo al correr tests sobre código que no controlas; aquí los tests son propios.
- **Corrección:** `vitest` y `@vitest/browser-playwright` `^4.1.11` → `^4.1.12`.
- **Nota:** los cuatro paquetes `@vitest` se fijan entre sí con peers de versión exacta; el lockfile no re-resolvía con `npm audit fix` ni `npm update`. Hubo que desinstalar la pila (`vitest`, `@vitest/browser-playwright`, `vitest-browser-react`) e reinstalarla junta. Playwright re-descargó Chromium (revisión 1243).

### 3. `ws` 8.0.0–8.22.2 (high) — transitivo vía vitest browser/playwright

- **Qué:** DoS por agotamiento de memoria en pongs automáticos sin límite ([GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)).
- **Riesgo real:** bajo — contexto de dev server, no de la app en producción.
- **Corrección:** resuelto por la actualización de la pila de vitest.

## Verificación

| Comando | Resultado |
|---|---|
| `npm audit` | 0 vulnerabilidades |
| `npm run lint` (oxlint) | ✅ |
| `npm run lint:fsd` (steiger 0.10) | ✅ No problems found |
| `npm run build` (tsc + vite) | ✅ 418 módulos |
| `npm test` (Vitest Browser Mode) | ✅ 234/234 en 35 archivos |
| `npm run check:compiler` | ❌ 1 hallazgo **pre-existente**, ver [`pendientes.md`](./pendientes.md) |

## Fuera de alcance

- El aviso de `msw@2.15.0` postinstall en `npm install` no es una vulnerabilidad: es un aviso de allowScripts y su postinstall es un no-op con `catch`.
- No se usó `npm audit fix --force`: habría cambiado steiger sin control sobre qué más tocaba.
