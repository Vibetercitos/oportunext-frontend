# Pendientes

Hallazgos de auditoría aceptados o aplazados. Cada uno indica por qué no se corrigió y cuál es el arreglo propuesto. Al corregirlo, muévelo al reporte de fecha correspondiente y quítalo de aquí.

## 1. `check:compiler` falla por `OnboardingPanel` — CI de main rojo

- **Detectado:** 2026-12-07 (auditoría de dependencias).
- **Gravedad:** media — `npm run check:compiler` corre en CI ([`.github/workflows/ci.yml:52`](../../.github/workflows/ci.yml)) y falla en main; no es un bug de usuario.
- **Causa:** `src/features/onboarding/ui/OnboardingPanel.tsx:105` tiene `// eslint-disable-next-line react-hooks/exhaustive-deps` en un `useEffect` de montaje. React Compiler 1.0 se salta, sin avisar, cualquier componente con reglas de react-hooks deshabilitadas (limitación conocida listada en `CLAUDE.md`). Es el «1 de 125 componentes» que menciona el doc de arquitectura.
- **Por qué quedó pendiente:** decisión del equipo — el PR de la auditoría de dependencias queda solo con cambios de `package.json`/lockfile.
- **Arreglo propuesto:** quitar el `eslint-disable` usando `useEffectEvent` (React 19.2, ya disponible en el repo) para encapsular `load` y que el efecto de montaje no declare la dependencia, tal como sugiere el propio `check:compiler`. Verificar con `npm run check:compiler` + `npm test`.
