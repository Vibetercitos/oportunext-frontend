# Tasks

## 1. React Compiler

- [x] 1.1 Instalar `@rolldown/plugin-babel`, `@babel/core` y `babel-plugin-react-compiler` (Babel 8 trae sus tipos), y agregar `babel({ presets: [reactCompilerPreset()] })` en `vite.config.ts`; verificar que `npm run build` genera componentes compilados (importan `react/compiler-runtime`)
- [x] 1.2 Correr toda la suite (`npm test`) con el compilador activo y verificar que no hay regresiones

## 2. Acciones de React 19

- [x] 2.1 `EditProfileForm`: guardar con `useActionState` (estado `idle`, `saved` o `error`, e `isPending` para "Guardando…") en lugar de los `useState` manuales, manteniendo `onSaved` y `onStatusChange`; verificar con las pruebas de "Mi perfil" (guardado, error, ubicación del catálogo)

## 3. Verificación

- [x] 3.1 `npm run lint`, `npm run lint:fsd`, `npm run typecheck`, `npm test` y `npm run build` en verde

## Workflow follow-up

- Abrir el PR, esperar CI y fusionar; archivar el change.
