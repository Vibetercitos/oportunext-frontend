# Design

## Context

El frontend ya tiene React Router, FSD, MSW y Vitest Browser Mode. El diseño visual vive en `docs/design-system/` y en el HTML de referencia generado por el equipo. Este cambio convierte esa referencia en una base ejecutable dentro de la app.

## Goals / Non-Goals

**Goals:**
- Usar tokens semánticos de Tailwind y evitar colores sueltos en componentes nuevos.
- Mantener `pages first`: las pantallas mock componen componentes compartidos y entidades visuales, sin introducir features prematuras.
- Permitir que cada spec funcional posterior conecte API o modifique el mock sin reescribir layouts base.
- Mantener las pruebas con Vitest Browser Mode como mecanismo estándar para componentes y pantallas.

**Non-Goals:**
- Elegir proveedor de mapas.
- Simular todos los estados reales de backend.
- Crear un design system externo a la aplicación.

## Decisions

### Tokens en `src/app/styles`

Los tokens de marca, categorías, estados, radios, sombras y tipografías pasan a estar disponibles como tema Tailwind v4 en `src/app/styles/index.css`.

**Por qué:** el diseño debe estar disponible para componentes de producción y tests, no solo como documentación en `docs/`.

### Mock navegable con datos locales

Las pantallas del MVP 1 se renderizan con datos locales, manteniendo rutas protegidas por rol.

**Por qué:** permite validar jerarquía visual, navegación y composición mientras el backend termina sus contracts.

### Componentes compartidos mínimos

`shared/ui` contiene primitivos visuales reutilizables: botones, badges, chips, toggles, segmented controls, avatar y tiles de datos.

**Por qué:** las specs posteriores deben implementar sobre estos componentes y extenderlos cuando el comportamiento lo exija.

### Browser-based component testing obligatorio

Los specs de UI deben traducir escenarios `WHEN/THEN` a pruebas con Vitest Browser Mode. MSW se usa cuando el escenario depende de API; datos locales se aceptan solo para mocks de fundación.

**Por qué:** alinea el frontend con ADR-013 y evita probar componentes React en un DOM artificial cuando el objetivo del MVP es validar interfaz real.

## Riesgos / Trade-offs

- **[Riesgo]** El mock local se aleja del contrato backend. **[Mitigación]** cada capability posterior debe reemplazar datos locales por contratos/API y actualizar tests.
- **[Riesgo]** Componentes compartidos demasiado genéricos. **[Mitigación]** mantener la fundación pequeña y extraer features solo cuando haya comportamiento real.
