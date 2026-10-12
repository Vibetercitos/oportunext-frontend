# Tasks

## 1. Entidad de convocatoria

- [ ] 1.1 `entities/convocatoria`: tipos y cliente API (búsqueda con filtros, detalle), y verificar con test unitario el mapeo de la respuesta al modelo del cliente

## 2. Features (con tests de componente)

- [ ] 2.1 `features/buscar-convocatorias`: texto + filtros (área, modalidad, horario, fecha), y verificar con tests de componente "lista sin filtros" y "filtros combinados"
- [ ] 2.2 `features/filtro-ubicacion`: departamento/provincia/distrito + incluir virtuales, y verificar con test de componente "filtrar por departamento"
- [ ] 2.3 `features/cerca-de-mi`: permiso de geolocalización, radio seleccionable, fallback a distrito, y verificar con tests de componente "con permiso del navegador" y "sin permiso del navegador"
- [ ] 2.4 `features/denunciar-convocatoria`: modal con motivo y comentario opcional, y verificar con tests de componente "denuncia exitosa" y "convocatoria ya denunciada por este voluntario"

## 3. Widgets

- [ ] 3.1 `widgets/mapa-convocatorias`: componente de mapa con marcadores y resumen al tocar uno, detrás de una interfaz propia (sin exponer la librería concreta al resto del código), y verificar con test de componente "cambiar a vista de mapa"

## 4. Páginas

- [ ] 4.1 `pages/buscar-convocatorias`: compone búsqueda, filtros, ubicación, cerca de mí y el alternador lista/mapa sobre un estado de filtros compartido
- [ ] 4.2 `pages/detalle-convocatoria`: información completa, ubicación, distancia, accesos a postular y denunciar, y verificar con test de componente "ver el detalle"

## 5. Verificación de extremo a extremo

- [ ] 5.1 Test e2e (o de integración con mocks de API): buscar con filtros → cambiar a mapa → los mismos resultados aparecen como marcadores, y verificar que pasa en CI
- [ ] 5.2 Test e2e: activar "cerca de mí" sin dar permiso → usa el distrito del perfil, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion`, `perfil-voluntario` (frontend) y de `convocatorias/busqueda`, `moderacion` (backend) con contrato de API estable.
- El widget de mapa queda bloqueado hasta elegir el proveedor de mapas a nivel de proyecto.
