# Tasks

> Datos: `POST /perfil/cv/upload-url`, `POST /perfil/imagenes/upload-url` y `POST /organizaciones/:id/imagenes/upload-url` responden `{ method, uploadUrl, key, fields, requiredHeaders, expiresInSeconds }`. Con `method: 'POST'`, el archivo va en un `FormData` con los `fields` y el campo `file`; con `PUT` (o sin `method`), va como cuerpo con `requiredHeaders`.

## 1. Subida compartida (con tests)

- [x] 1.1 Crear `shared/api/upload.ts` con `UploadTarget` y `uploadToTarget` (`POST` multipart o `PUT`), y exportarlos desde `shared/api`; verificar con `npx tsc -b --noEmit`
- [x] 1.2 Tests unitarios de `uploadToTarget`: `POST` envía los `fields` y el archivo; `PUT` envía el archivo con `requiredHeaders`; sin `method` usa `PUT`; una respuesta con error lanza `UPLOAD_FAILED`
- [x] 1.3 `pages/perfil` y `pages/perfil-organizacion` usan el `UploadTarget` y `uploadToTarget` compartidos en lugar de sus copias

## 2. Páginas (con tests de componentes)

- [x] 2.1 Los mocks de MSW de perfil y organización pueden responder con un `POST` firmado
- [x] 2.2 `perfil.test.tsx`: subir el CV con una subida firmada `POST` lo deja como vigente
- [x] 2.3 Test de organización: subir el logo con una subida firmada `POST` lo muestra

## 3. Vista previa del CV

- [x] 3.0 Agregar `frame-src https://api.cloudinary.com` a la CSP de `vite.config.ts`, para que el `iframe` del CV del postulante no quede en blanco

## 4. Verificación

- [x] 4.1 Correr `npm run lint`, `npx tsc -b --noEmit`, `npm run lint:fsd`, `npm test` y `npm run build` sin errores

## Workflow follow-up

- Implementar junto con el change hermano `add-cloudinary-profile-storage` de oportunext-backend.
- Archivar el change una vez revisado e implementado.
