# Tasks

## 1. Entidad de perfil

- [ ] 1.1 `entities/perfil`: tipos, catálogos locales, cliente API (obtener, guardar perfil, CV, imágenes) y mapeo de `missingFields`
- [ ] 1.2 UI básica de perfil: indicador de completitud y resumen con chips

## 2. Features

- [ ] 2.1 `features/editar-perfil`: formulario con nombres, apellidos, documento, fecha de nacimiento, ubicación, habilidades, intereses, experiencia, bio y disponibilidad
- [ ] 2.2 `features/subir-cv`: flujo de 2 pasos (pedir URL → subir → confirmar) con estado de progreso y validación PDF
- [ ] 2.3 `features/subir-imagen-perfil`: foto de perfil, banner y galería con validación de imagen

## 3. Página

- [ ] 3.1 `pages/perfil`: compone formulario, subida de CV, subida de imágenes e indicador de completitud
- [ ] 3.2 Mostrar `missingFields` con etiquetas entendibles y resaltar campos faltantes

## 4. Verificación

- [ ] 4.1 Test de integración con mocks de API: guardar perfil con mínimos duros
- [ ] 4.2 Test de integración con mocks de API: perfil completo/incompleto según respuesta backend
- [ ] 4.3 Test de integración con mocks de API: subir CV válido y rechazar archivo no PDF

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion` (frontend) y de `perfiles` (backend) con contrato de API estable.
