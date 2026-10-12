# Tasks

## 1. Entidad de perfil

- [ ] 1.1 `entities/perfil`: tipos y cliente API (obtener, guardar perfil), y verificar con test unitario el mapeo de la respuesta de la API al modelo del cliente

## 2. Features (con tests de componente)

- [ ] 2.1 `features/editar-perfil`: formulario con los 6 campos (habilidades, intereses, experiencia, disponibilidad, modalidad, ubicación), y verificar con tests de componente "guardar el perfil" y "editar un dato guardado"
- [ ] 2.2 `features/subir-cv`: flujo de 2 pasos (pedir URL → subir → confirmar) con estado de progreso, y verificar con tests de componente "subir o reemplazar el CV" y "archivo no soportado"

## 3. Página

- [ ] 3.1 `pages/mi-perfil`: compone el formulario, la subida de CV y el indicador de completitud (campos faltantes resaltados), y verificar con tests de componente "perfil incompleto" y "perfil completo"

## 4. Verificación de extremo a extremo

- [ ] 4.1 Test e2e (o de integración con mocks de API): completar los 3 campos obligatorios → el indicador pasa a "completo", y verificar que pasa en CI
- [ ] 4.2 Test e2e: subir un CV → queda reflejado como CV vigente, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion` (frontend) y de `perfiles` (backend) con contrato de API estable.
