# Design

## Context

Depende de `autenticacion` (roles `manager` para editar, cualquier rol autenticado para ver). Consume `organizaciones` de `oportunext-backend`. Mismo patrón de subida de imágenes que `perfil-voluntario` (URL prefirmada, flujo de 2 pasos).

## Goals / Non-Goals

**Goals:**
- Que el catálogo de rubro/categoría sea el mismo que ya usan los intereses del voluntario (un solo lugar en el frontend, no duplicado).
- Que el gestor pueda guardar el perfil vacío sin fricción (nada es obligatorio).

**Non-Goals:**
- Reordenar o recortar imágenes de la galería.
- El campo "voluntariados publicados" no se edita acá — es de solo lectura, viene del backend.

## Decisions

### Ubicación en FSD: un solo slice `pages/perfil-organizacion` con 2 páginas
Dado lo aprendido en `perfil-voluntario` (Steiger marca como insignificantes las slices de un solo consumidor), esta vez se arma directo así, sin pasar por `entities/`/`features/`:

- `pages/perfil-organizacion/model/organization-profile.ts`: tipos y catálogo de rubro (mismo array de categorías que `interestOptions` de `pages/perfil`).
- `pages/perfil-organizacion/api/organization-profile-api.ts`: cliente API.
- `pages/perfil-organizacion/ui/MiOrganizacionPage.tsx`: formulario de edición (gestor).
- `pages/perfil-organizacion/ui/UploadOrganizationImageCard.tsx`: logo + galería.
- `pages/perfil-organizacion/ui/OrganizacionPage.tsx`: vista de lectura (cualquier rol), ruta `/organizations/:id`.

### Catálogo de rubro duplicado como constante, no importado de `pages/perfil`
`categoryOptions` en `pages/perfil-organizacion/model` es una copia literal de los mismos 5 valores que `interestOptions` en `pages/perfil/model/profile.ts`, no una importación cruzada entre páginas.

**Por qué:** importar entre dos slices de `pages/` rompe la regla de FSD de que las páginas no se importan entre sí (solo capas inferiores). Son 5 valores — mantener dos listas idénticas es más barato que forzar una dependencia que Steiger rechazaría. Si el catálogo crece o se comparte con una tercera pantalla, se promueve a `shared/config` en ese momento.

### Vista de lectura es su propia ruta, no un modal desde el detalle de convocatoria
`/organizations/:id` es una página propia (no un modal), porque `busqueda-convocatorias` (que enlazaría desde el detalle) todavía no existe — esta capability no puede depender de una pantalla no implementada. Cuando se implemente, solo agrega un `<Link>`.

## Riesgos / Trade-offs

- **[Riesgo]** Catálogo de rubro duplicado en 2 archivos se desincroniza → **[Mitigación]** mismo riesgo ya aceptado para los catálogos de `perfil-voluntario`; aceptable al tamaño actual (5 valores).
