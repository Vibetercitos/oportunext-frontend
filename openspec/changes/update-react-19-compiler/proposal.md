# Proposal

## Why

React JS es la tendencia de Languages and frameworks del proyecto (ADR-006, ADR-020). El Technology Radar vol. 34 la mantiene en Adopt por dos novedades de React 19: **React Compiler**, que memoriza en build y vuelve innecesarios `useMemo` y `useCallback` manuales, y las **acciones** (`useActionState`), que simplifican el estado de los formularios. Usamos React 19.2 sin ninguna de las dos, así que la tendencia no se usa como la describe el Radar.

## What Changes

- **React Compiler** en el build, por la vía estable que documenta `@vitejs/plugin-react` 6: el preset de Babel `reactCompilerPreset` con `@rolldown/plugin-babel`. La variante nativa en Rust (`compiler: true`) está marcada como experimental.
- **`useActionState`** en el formulario de "Mi perfil": reemplaza el estado manual de guardado (`saving`, `saved`, `error`) por la acción de React 19 y su indicador de envío.
- Sin cambios de comportamiento visibles ni de contratos (`skip_specs`).

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- `vite.config.ts` y dependencias de desarrollo: `@rolldown/plugin-babel`, `@babel/core` y `babel-plugin-react-compiler` (Babel 8 trae sus tipos).
- `pages/perfil/ui/EditProfileForm.tsx`.
- Las pruebas existentes de "Mi perfil" verifican que el comportamiento no cambia.
