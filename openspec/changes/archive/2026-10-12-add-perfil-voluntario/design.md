# Design

## Context

Depende de `autenticacion` (rol `voluntario`). Consume `perfiles` de `oportunext-backend`, que expone autogestión del perfil, subida de CV e imágenes vía URL prefirmada.

El diseño visual debe respetar `docs/design-system`: pantalla vivaz para voluntario, tarjeta de perfil con portada, avatar/foto de perfil, chips de habilidades/intereses, Dropzone y anillo/indicador de completitud. No recalcula completitud: muestra `isComplete` y `missingFields` del backend.

## Contrato de la API

Fuente de verdad de los endpoints de `perfiles` consumidos por la pantalla de perfil:

| Método | Endpoint | Descripción | Cuerpo solicitud | Respuesta éxito |
|---|---|---|---|---|
| `GET` | `/perfil` | Obtiene el perfil del voluntario autenticado | — | `200 OK` `{ id, userId, firstName, lastName, documentType, documentNumber, birthDate, department, province, district, profilePhotoUrl, bannerPhotoUrl, galleryPhotoUrls, skills, interests, experience, bio, availability, hasCv, isComplete, missingFields }` |
| `PUT` | `/perfil` | Actualiza datos del perfil | `{ firstName, lastName, documentType, documentNumber, birthDate?, department?, province?, district?, skills?, interests?, experience?, bio?, availability? }` | `200 OK` (Perfil con completitud actualizada) |
| `POST` | `/perfil/cv/upload-url` | Pide URL prefirmada para CV | — | `200 OK` `{ uploadUrl, key, expiresInSeconds, requiredHeaders }` |
| `POST` | `/perfil/cv/confirmar` | Confirma la subida del CV | `{ key }` | `200 OK` (Perfil actualizado con `hasCv: true`) |
| `POST` | `/perfil/imagenes/upload-url` | Pide URL prefirmada para imagen | `{ type: 'profile_photo' \| 'banner' \| 'gallery', contentType }` | `200 OK` `{ uploadUrl, key, expiresInSeconds, requiredHeaders }` |
| `POST` | `/perfil/imagenes/confirmar` | Confirma la subida de imagen | `{ type, key }` | `200 OK` (Perfil actualizado) |

## Goals / Non-Goals

**Goals:**
- Que el voluntario vea qué le falta para completar su perfil.
- Que la subida de CV e imágenes no bloquee el formulario principal.
- Que el cliente valide formato básico antes de pedir URL de subida.
- Que no exista campo de modalidad en el perfil.

**Non-Goals:**
- Editor de CV o parsing de su contenido.
- Catálogo backend de intereses/habilidades.
- Edición avanzada de galería con crop/reordenamiento.

## Decisions

### Ubicación en FSD (revisado al implementar)
Plan original: `entities/perfil` + 3 slices en `features/`. Al implementar, Steiger (regla `fsd/insignificant-slice`, parte del CI) marcó las 4 como de una sola referencia — ninguna otra capability consume todavía `VolunteerProfile`/`profileApi` ni esos formularios. Se fusionaron en la página:

- `pages/perfil/model/profile.ts`: tipos y catálogos locales.
- `pages/perfil/api/profile-api.ts`: cliente API (perfil, CV, imágenes).
- `pages/perfil/ui/ProfileCompleteness.tsx`: resumen/completitud.
- `pages/perfil/ui/EditProfileForm.tsx`, `UploadCvCard.tsx`, `UploadProfileImageCard.tsx`: antes planeados como `features/*`.
- `pages/perfil/ui/PerfilPage.tsx`: compone todo lo anterior, con carga real desde `GET /perfil`.

**Por qué no se peleó contra Steiger:** es una regla del proyecto ya aplicada a otras slices (ADR-006), no una preferencia de esta propuesta. Promover de vuelta a `entities/`/`features/` cuando una segunda capability (ej. `revision-postulantes` del gestor, que en el backend ya tiene `ManagerProfileView`) necesite reusar estos módulos es un `git mv` simple, sin tocar lógica.

### El indicador de completitud es el que devuelve el backend
La pantalla muestra `isComplete` y `missingFields` tal como los devuelve la API. El cliente no reimplementa reglas como "todo excepto banner/galería/CV".

### Disponibilidad e intereses
El frontend usa catálogos locales compartidos:

- disponibilidad: `weekday_mornings`, `weekday_afternoons`, `weekday_evenings`, `weekends`, `flexible`;
- intereses: categorías iniciales de producto;
- habilidades: sugerencias del frontend más opción de texto libre.

### Subida de archivos como flujo visible de 2 pasos
1. Seleccionar archivo → validar tipo/tamaño básico → pedir URL prefirmada.
2. Subir directo a la URL → confirmar al backend.

La UI muestra estados `idle`, `uploading`, `success`, `error`.

## Riesgos / Trade-offs

- **[Riesgo]** Catálogos locales se desincronizan del backend → **[Mitigación]** mantenerlos en `entities/perfil` como contrato único del frontend hasta que exista endpoint de catálogo.
- **[Riesgo]** La subida falla a mitad de camino → **[Mitigación]** timeout explícito, mensaje de error y opción de reintentar.
