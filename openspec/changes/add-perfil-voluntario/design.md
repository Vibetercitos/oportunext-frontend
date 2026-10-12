# Design

## Context

Depende de `autenticacion` (rol `voluntario`). Consume `perfiles` de `oportunext-backend`, que expone autogestión del perfil, subida de CV e imágenes vía URL prefirmada.

El diseño visual debe respetar `docs/design-system`: pantalla vivaz para voluntario, tarjeta de perfil con portada, avatar/foto de perfil, chips de habilidades/intereses, Dropzone y anillo/indicador de completitud. No recalcula completitud: muestra `isComplete` y `missingFields` del backend.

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

### Ubicación en FSD
- `entities/perfil`: tipos, cliente API, mapeo de `missingFields`, componentes de resumen/completitud.
- `features/editar-perfil`: formulario completo del perfil.
- `features/subir-cv`: flujo de 2 pasos (pedir URL → subir → confirmar).
- `features/subir-imagen-perfil`: flujo equivalente para foto de perfil/banner/galería.
- `pages/perfil`: compone formulario, CV, imágenes e indicador de completitud.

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
