# Proposal

## Why

El backend cierra la primera etapa del Matching IA (change `add-matching-feedback` de oportunext-backend, ADR-018): para medir si las recomendaciones sirven necesita saber cuándo el voluntario abre una. Hoy "Recomendadas para ti" no avisa nada al backend.

## What Changes

- Al abrir una recomendación con "Ver", la aplicación avisa el clic con `POST /recommendations/:id/click`, usando el `id` que ahora trae cada recomendación.
- El aviso no bloquea ni retrasa la navegación al detalle, y si falla no muestra ningún error: el voluntario no tiene que enterarse.
- `OpportunityCard` suma una prop opcional `onOpen`, que se llama al pulsar su enlace; el resto de usos no cambia.
- Mock de MSW del nuevo endpoint.

## Capabilities

### New Capabilities

### Modified Capabilities
- `busqueda-convocatorias`: agrega el requisito de avisar al backend cuando el voluntario abre una recomendación.

## Impact

- `pages/buscar-convocatorias`: `model/recommendation.ts` (campo `id`), `api/recommendations-api.ts` (`click`) y `ui/RecommendedOpportunities.tsx`.
- `entities/convocatoria`: prop `onOpen` en `OpportunityCard`.
- `test/msw/search-backend.ts`: handler de `POST /recommendations/:id/click` que guarda los clics para las pruebas.
- Depende del change hermano `add-matching-feedback` del backend. Si el frontend se publica antes, el `id` no llega y no se envía nada.
