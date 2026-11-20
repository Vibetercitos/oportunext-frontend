# Proposal

## Why

El backend pasa los archivos de perfiles y organizaciones a Cloudinary (change `add-cloudinary-profile-storage` de oportunext-backend), porque en el entorno desplegado ninguna subida funcionaba: foto, banner, galería y CV del voluntario, ni logo y galería de la organización. Cloudinary no recibe un `PUT` del archivo como S3, sino un `POST` multipart con los campos firmados que entrega el backend. Hoy el frontend solo sabe hacer `PUT`.

## What Changes

- La respuesta de `upload-url` (perfil y organización) trae `method` (`PUT` o `POST`) y `fields`. El cliente sube con `POST` de un `FormData` (los `fields` más `file`) cuando `method` es `POST`, y con `PUT` del archivo y `requiredHeaders` en el resto. Sin `method`, sigue con `PUT`, así que funciona con un backend anterior.
- La función de subida, hoy duplicada en `pages/perfil` y `pages/perfil-organizacion`, pasa a `shared/api` como `uploadToTarget`, y las dos páginas la usan desde ahí.
- La UI no cambia: el `key` que se confirma sigue viniendo del backend antes de subir.
- La CSP ya permite `https://api.cloudinary.com` en `connect-src` y `https://res.cloudinary.com` en `img-src` (imágenes de las convocatorias). Suma `frame-src https://api.cloudinary.com`: el gestor previsualiza el CV del postulante en un `iframe` con el enlace firmado de Cloudinary, y sin esa directiva el navegador lo bloqueaba por `default-src 'self'` (lo detectó la prueba con Playwright en el despliegue).

## Capabilities

### New Capabilities

### Modified Capabilities

Ninguna. Los requisitos de `perfil-voluntario` y `perfil-organizacion` describen subir, reemplazar y ver archivos, no el protocolo de subida, así que no cambian. El change declara `skip_specs: true`.

## Impact

- `shared/api`: nuevo `upload.ts` con el tipo `UploadTarget` y `uploadToTarget`.
- `pages/perfil/api/profile-api.ts` y `pages/perfil-organizacion/api/organization-profile-api.ts`: usan el `UploadTarget` y `uploadToTarget` compartidos.
- `test/msw`: los mocks de perfil y organización pueden responder con `POST` firmado para probar ese camino.
- Depende del change hermano del backend para funcionar en el despliegue.
