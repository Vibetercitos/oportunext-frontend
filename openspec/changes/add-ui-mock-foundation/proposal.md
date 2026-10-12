# Proposal

## Qué cambia

Agregar una fundación visual mock-first para el frontend de OportuNext: tokens de diseño en código, Tailwind configurado con nombres semánticos, componentes reutilizables, pantallas mock navegables para los roles del MVP 1 y pruebas de navegador como contrato mínimo de integración visual.

## Por qué

El equipo ya cuenta con un diseño base en el artefacto `OportuNext — MVP 1 · UI.html`. Antes de implementar cada capability contra backend, la SPA necesita reflejar ese diseño como mock navegable para que las siguientes features conecten datos y comportamiento sin rehacer estructura visual, rutas ni componentes compartidos.

## Alcance

- Tokens y estilos base en `src/app/styles`.
- Componentes reutilizables en `shared/ui`.
- Entidades visuales reutilizables para categorías y convocatorias.
- Pantallas mock para voluntario, gestor y administrador.
- Rutas protegidas renderizando las pantallas mock correspondientes.
- Tests con Vitest Browser Mode que verifiquen navegación y render de las pantallas principales.

## Fuera de alcance

- Conectar estas pantallas a la API real.
- Implementar mapas con proveedor real.
- Implementar validaciones de negocio completas de cada flujo.
- Reproducir el diseño pixel-perfect; el HTML es una base visual, no una fuente normativa de comportamiento.
