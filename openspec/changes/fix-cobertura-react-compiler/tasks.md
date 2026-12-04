# Tasks

## 1. Medición

- [x] 1.1 Medir el build real con el `logger` de React Compiler: 78 funciones optimizadas y 73 errores en 35 archivos
- [x] 1.2 Aislar la causa del error `AssignmentPattern`: los mismos archivos compilan con Babel 7 y fallan con Babel 8

## 2. Corrección

- [x] 2.1 `@babel/core` 7 (de 73 a 19 errores)
- [x] 2.2 Sin `try/finally` en 13 componentes, verificando que ningún `try` o `catch` retorna o relanza
- [x] 2.3 Expresiones con valor fuera del `try/catch` (ApplyButton, OpportunityForm, ConvocatoriaDetallePage, EditOrganizationProfileForm y las páginas admin de organizaciones, usuarios y denuncias), y `placeOf` en el detalle admin
- [x] 2.4 `loadDriver()` fuera de `OnboardingCue`
- [x] 2.5 Quitar los 11 `useMemo`/`useCallback` manuales; `useEffectEvent` en el redimensionado de `RecommendedOpportunities`

## 3. Control

- [x] 3.1 `scripts/react-compiler-check.mjs`, `npm run check:compiler` y paso en el CI; verificar que falla al reintroducir un `finally` en `StatusActions` y que muestra la corrección
- [x] 3.2 Reglas en `CLAUDE.md`, `CI_CD.md` y en el comentario de `vite.config.ts`

## 4. Verificación

- [x] 4.1 `npm run lint`, `npx tsc -b`, `npm run lint:fsd`, `npm run check:compiler` (1 excepción aceptada) y `npm test` (223 pruebas en Chromium) en local
- [ ] 4.2 CI del PR en verde
