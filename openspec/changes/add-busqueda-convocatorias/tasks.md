# Tasks

## 1. Base

- [x] 1.1 `entities/convocatoria`: tipos de la búsqueda (`OpportunitySummary`, `OpportunityDetail`, `SearchResult`), nombres de las franjas horarias y `OpportunityCard` sobre el modelo de la API; retirar `CONVOCATORIAS_MOCK`, `ConvocatoriaCard` y `EstadoConvocatoriaBadge`; verificar con test de componente que la tarjeta muestra categoría, organización, lugar y distancia. **Datos:** del backend
- [x] 1.2 `shared/ui/map`: varios marcadores con número y selección, y círculo del radio; verificar con test de componente que elegir un marcador avisa cuál fue
- [x] 1.3 Franjas horarias en el formulario del gestor (`features/publicar-convocatoria`) y en el backend falso de MSW; verificar con test de componente que se envían y que "Datos obligatorios incompletos" marca las franjas. **Datos:** estado local hasta guardar
- [x] 1.4 Backend falso de MSW para la búsqueda y el detalle (`test/msw/search-backend.ts`) con las mismas reglas de visibilidad, filtros y distancia del contrato

## 2. Página de búsqueda (con tests de componente: Vitest Browser Mode + MSW)

- [x] 2.1 Lista con texto, categorías, modalidad y "Cuándo" sobre los filtros de la URL; verificar "Lista sin filtros", "Filtros combinados" y "Sin resultados". **Datos:** resultados del backend; filtros en la URL
- [x] 2.2 Ubicación (departamento, provincia y distrito) e "incluir virtuales"; verificar "Filtrar por departamento". **Datos:** listas del backend
- [x] 2.3 "Cerca de mí": permiso del navegador, radio y respaldo del perfil; verificar "Con permiso del navegador", "Sin permiso del navegador" y "Sin permiso y sin distrito en el perfil". **Datos:** la ubicación del navegador solo en memoria; el punto de referencia lo devuelve el backend
- [x] 2.4 Vista de mapa con los mismos resultados; verificar "Cambiar a vista de mapa"

## 3. Detalle

- [x] 3.1 `pages/convocatoria-detalle` conectada a `GET /opportunities/:id`, con imágenes, mapa, distancia y botones de postular y denunciar deshabilitados hasta que existan; verificar "Ver el detalle" y "Convocatoria que ya no está disponible". **Datos:** del backend
- [x] 3.2 Perfil de organización: la categoría de sus convocatorias con su nombre del design system, y verificar con su test de componente

## 4. Verificación de extremo a extremo (integración con MSW)

- [x] 4.1 Buscar con filtros → cambiar a mapa → los mismos resultados aparecen como marcadores → abrir el detalle, y verificar que pasa en CI
- [x] 4.2 Activar "cerca de mí" sin dar permiso → usa el distrito del perfil, y verificar que pasa en CI

## Workflow follow-up

- Avisar a Alwin: el detalle deja el botón "Postular" listo para su feature, y el perfil de organización ya muestra convocatorias reales.
- Archivar el change una vez revisado e implementado.
