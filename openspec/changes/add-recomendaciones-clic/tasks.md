# Tasks

## 1. Contrato y mock

- [x] 1.1 `model/recommendation.ts`: campo `id` (viene del backend) y `recommendationsApi.click(id)` con `POST /recommendations/:id/click`; verificar con `npm run typecheck`
- [x] 1.2 `test/msw/search-backend.ts`: `id` en las recomendaciones del estado y handler del clic que guarda los ids recibidos (estado del mock, no de la aplicación); verificar que las pruebas existentes siguen pasando

## 2. Aviso del clic

- [x] 2.1 `OpportunityCard`: prop opcional `onOpen` en el enlace "Ver"; verificar que las pruebas de las tarjetas de búsqueda siguen pasando sin cambios
- [x] 2.2 `RecommendedOpportunities`: al pulsar "Ver", llamar a `click` sin esperar la respuesta e ignorar el error (estado local: ninguno); pruebas de componentes con Vitest Browser Mode que verifican que el clic llega al mock con el id correcto, que el detalle se abre aunque el aviso responda 500 y que abrir desde los resultados de búsqueda no avisa nada

## 3. Verificación

- [x] 3.1 `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` en verde
- [x] 3.2 Prueba manual contra el backend local con el change hermano: pulsar "Ver" en una recomendación y ver `clicked_at` en la tabla `recommendations`

## Workflow follow-up

- Abrir el PR después del del backend, esperar CI y fusionar.
- Probar en el despliegue y archivar el change.
