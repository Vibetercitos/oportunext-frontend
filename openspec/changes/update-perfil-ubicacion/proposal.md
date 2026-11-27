# Proposal

## Why

El Matching IA mide la distancia desde el distrito del perfil buscándolo en el catálogo de ubicaciones del backend por nombre exacto (departamento, provincia y distrito, sin distinguir mayúsculas ni tildes). Hoy el perfil los pide como texto libre: con una errata, una abreviatura ("SJL") o un nombre distinto al oficial ("Cercado de Lima"), las recomendaciones dejan de filtrar por distancia. Elegir la ubicación desde el catálogo lo evita.

## What Changes

- En el formulario del perfil, departamento, provincia y distrito pasan de campos de texto a **tres listas encadenadas** con el catálogo del backend (`/locations`), igual que los filtros de la búsqueda: al elegir el departamento se cargan sus provincias, y al elegir la provincia, sus distritos.
- Se guardan los nombres tal como vienen del catálogo, así que el backend siempre los reconoce. El contrato de `PUT /perfil` no cambia.
- Si el perfil ya tenía una ubicación escrita a mano, las listas la preseleccionan cuando coincide con el catálogo; si no coincide, quedan vacías y muestran lo guardado antes, para que el voluntario elija la correcta.
- Si el catálogo no carga, la aplicación avisa y deja guardar el resto del perfil sin cambiar la ubicación.

## Capabilities

### New Capabilities

### Modified Capabilities
- `perfil-voluntario`: el formulario de perfil pide la ubicación aproximada eligiéndola del catálogo de ubicaciones.

## Impact

- `pages/perfil`: `ui/EditProfileForm.tsx` y un componente nuevo de la página para las listas de ubicación; reutiliza `locationApi` de `entities/ubicacion`.
- `test/msw`: handlers de `/locations` para las pruebas del perfil, si no existen.
- Backend: sin cambios; el change hermano `add-matching-feedback` avisa en las recomendaciones cuando un perfil ya guardado tiene un distrito que no reconoce.
