# Proposal

## Why

El backend agrega el Matching IA, primera etapa (change `add-matching` de oportunext-backend, ADR-018): `GET /recommendations` devuelve las convocatorias que mejor se ajustan al perfil del voluntario, con puntaje, razones y advertencias. El voluntario tiene que verlas al entrar a "Descubrir", que es la propuesta de valor del producto (RF-03).

## What Changes

- Sección **"Recomendadas para ti"** en la página de búsqueda, arriba de los filtros, en la vista de lista y sin filtros activos (al filtrar, el voluntario está buscando algo concreto y la sección estorba).
- Cada recomendación usa la misma tarjeta de la búsqueda (`OpportunityCard`), más el porcentaje de afinidad, las razones y las advertencias.
- Si el perfil no existe o está incompleto, la sección muestra el aviso del backend con un enlace a "Mi perfil".
- Si la petición falla, la sección no se muestra y la búsqueda sigue funcionando.
- Mock de MSW de `GET /recommendations` para las pruebas.

## Capabilities

### New Capabilities

### Modified Capabilities
- `busqueda-convocatorias`: agrega el requisito "Recomendadas para ti".

## Impact

- `pages/buscar-convocatorias`: `api/recommendations-api.ts`, `model/recommendation.ts` y `ui/RecommendedOpportunities.tsx`; la página monta la sección.
- `test/msw/search-backend.ts`: handler de `GET /recommendations` (vacío por defecto, configurable por prueba).
- Depende del change hermano `add-matching` del backend.
