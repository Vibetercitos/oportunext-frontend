# Tasks

## 1. Entidad de perfil

- [x] 1.1 Tipos, catálogos locales, cliente API (obtener, guardar perfil, CV, imágenes) y mapeo de `missingFields` — vive en `pages/perfil/{model,api}`, no en `entities/perfil` (ver nota de ubicación FSD más abajo)
- [x] 1.2 UI básica de perfil: indicador de completitud y resumen con chips (`ProfileCompleteness`)

## 2. Features

- [x] 2.1 Formulario con nombres, apellidos, documento, fecha de nacimiento, ubicación, habilidades, intereses, experiencia, bio y disponibilidad (`EditProfileForm`)
- [x] 2.2 Flujo de 2 pasos (pedir URL → subir → confirmar) con estado de progreso y validación PDF (`UploadCvCard`)
- [x] 2.3 Foto de perfil, banner y galería con validación de imagen (`UploadProfileImageCard`)

**Nota de ubicación FSD:** el `design.md` original proponía `entities/perfil` y 3 slices en `features/`. Steiger (`fsd/insignificant-slice`, chequeado en CI) marcó esas 4 slices como de una sola referencia — todas solo las consume `pages/perfil`. Se fusionaron ahí: `pages/perfil/{model,api,ui}`. Si una futura capability (`revision-postulantes`, panel de admin) necesita `VolunteerProfile`/`profileApi`, promoverlas de vuelta a `entities/perfil` en ese momento es un simple `git mv`.

## 3. Página

- [x] 3.1 `pages/perfil`: compone formulario, subida de CV, subida de imágenes e indicador de completitud, con carga real desde `GET /perfil` (antes era un mock estático sin conectar)
- [x] 3.2 Muestra `missingFields` con etiquetas entendibles y resalta campos faltantes (chips en `ProfileCompleteness`)

## 4. Verificación

- [x] 4.1 Test de integración con mocks de API: guardar perfil con mínimos duros, y mínimos obligatorios (el navegador bloquea el envío antes de llamar a la API)
- [x] 4.2 Test de integración con mocks de API: perfil completo/incompleto según respuesta backend
- [x] 4.3 Test de integración con mocks de API: subir CV válido y rechazar archivo no PDF
- [x] 4.4 Test de integración con mocks de API: subir foto de perfil y que la completitud se actualice
- [x] 4.5 Test de integración con mocks de API: editar un dato ya guardado

7/7 tests en `pages/perfil/ui/perfil.test.tsx`, mock de backend en `test/msw/profile-backend.ts`. Suite completa del repo: 77/77 tests, lint, `tsc -b` y `lint:fsd` (Steiger) en verde.

## Workflow follow-up

- Archivar el change.
