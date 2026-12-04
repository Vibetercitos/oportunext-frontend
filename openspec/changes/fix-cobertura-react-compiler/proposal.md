# Proposal

## Why

`update-react-19-compiler` activó React Compiler (tendencia React del Radar vol. 34, ADR-006 y ADR-020) con la promesa de que `useMemo` y `useCallback` manuales ya no hacen falta. Pero quedaban 18 memos manuales, y al medir el build real con el logger del compilador apareció que **el compilador no optimizaba casi la mitad del código**:

| Medición | Funciones optimizadas | Errores | Archivos sin optimizar |
|---|---|---|---|
| Antes (Babel 8) | 78 | 73 | 35 |
| Con Babel 7 | 103 | 19 | 16 |
| Después de este change | 119 | 1 | 1 (excepción documentada) |

El compilador no avisa en el build: deja el componente sin optimizar y sigue. Las causas fueron cuatro:

1. **Babel 8:** `babel-plugin-react-compiler` 1.0 no reconoce el AST de Babel 8 en las props con valor por defecto (`AssignmentPattern`). Afectaba a todo `shared/ui` (Button, Badge, Chip, Logo, MapView…).
2. **`try/finally`:** el compilador 1.0 no lo soporta (13 componentes).
3. **Expresiones con valor dentro de `try/catch`:** ternarios, `?.`, `??` y `&&` (7 componentes), más un caso de `?.` dentro de una prueba lógica.
4. **`import()` dinámico** dentro del componente (`OnboardingCue`).

## What Changes

- **`@babel/core` 7** en lugar de 8. `@rolldown/plugin-babel` admite las dos versiones.
- **13 componentes sin `finally`:** su código pasa a después del `try/catch`. Es equivalente, porque ninguno retorna ni relanza dentro del `try` o del `catch`.
- **Expresiones con valor fuera del `try/catch`:**
  - se calculan antes del `try`;
  - o el `try` solo envuelve la llamada a la API y el resto va después;
  - o pasan a funciones fuera del componente (`savedMessage`, `reportErrorMessage`, `placeOf`).
- **`loadDriver()`** fuera del componente para el `import()` de driver.js.
- **Se quitan los 11 `useMemo`/`useCallback` manuales** de componentes que ahora compilan. El efecto de `RecommendedOpportunities` usa `useEffectEvent` para volver a medir al redimensionar.
- **`npm run check:compiler`** (`scripts/react-compiler-check.mjs`) en el CI: falla si un componente queda sin optimizar e indica la corrección. La excepción aceptada es `OnboardingPanel`: efecto de montaje intencional y función recursiva.
- `CLAUDE.md`, `CI_CD.md` y el comentario de `vite.config.ts` documentan las reglas.
- Sin cambios de comportamiento visibles (`skip_specs`).

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- `package.json` y `package-lock.json` (`@babel/core` ^7.29 y el script `check:compiler`), `.github/workflows/ci.yml`, `scripts/react-compiler-check.mjs` y `vite.config.ts` (solo el comentario).
- 19 componentes en `entities/`, `features/`, `pages/` y `shared/ui/map`.
- Las 223 pruebas de componentes existentes verifican que el comportamiento no cambia.
