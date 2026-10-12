# Tasks

## 1. Features (con tests de componente)

- [ ] 1.1 `features/publicar-convocatoria`: formulario con todos los campos obligatorios, y verificar con tests de componente "publicación exitosa" y "datos obligatorios incompletos"
- [ ] 1.2 `features/confirmar-ubicacion`: geocodifica la dirección escrita y permite ajustar el marcador (reutiliza `widgets/mapa-convocatorias` en modo edición), y verificar con tests de componente "confirmar ubicación geocodificada" y "convocatoria virtual"

## 2. Páginas

- [ ] 2.1 `pages/nueva-convocatoria`: compone el formulario y la confirmación de ubicación
- [ ] 2.2 `pages/mis-convocatorias`: lista de convocatorias propias con estado, y verificar con tests de componente "ver mis convocatorias" y "convocatoria dada de baja"

## 3. Verificación de extremo a extremo

- [ ] 3.1 Test e2e (o de integración con mocks de API): publicar una convocatoria presencial → aparece publicada en "mis convocatorias", y verificar que pasa en CI
- [ ] 3.2 Test e2e: abrir una convocatoria propia dada de baja → se ve el motivo, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion` (frontend), `widgets/mapa-convocatorias` (introducido en `busqueda-convocatorias`) y de `convocatorias/publicacion` (backend) con contrato de API estable.
