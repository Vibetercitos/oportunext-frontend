# Design

## Context

Depende de `autenticacion` (rol `voluntario`). Consume `perfiles` de `oportunext-backend`, que expone subida de CV vía URL prefirmada de S3 (ver `design.md` de esa capability en el backend).

## Goals / Non-Goals

**Goals:**
- Que la subida del CV no bloquee la UI mientras el archivo viaja a S3.
- Que el indicador de "perfil completo" nunca contradiga lo que dice el backend (no recalcularlo con lógica propia en el cliente).

**Non-Goals:**
- Editor de CV o parsing de su contenido.

## Decisions

### Ubicación en FSD
- `entities/perfil`: modelo del perfil (tipos, API) y UI básica (card de resumen).
- `features/editar-perfil`: el formulario completo.
- `features/subir-cv`: la subida de archivo, como feature separada (tiene su propio flujo de 2 pasos: pedir URL prefirmada → subir → confirmar).
- `pages/mi-perfil`: compone el formulario, la subida de CV y el indicador de completitud.

### El indicador de completitud es el que devuelve el backend, no se recalcula en el cliente
La pantalla muestra `isComplete` y los campos faltantes tal como los devuelve la API; el cliente no reimplementa la regla "ubicación + disponibilidad + modalidad".

**Por qué:** si la regla cambia en el backend (por ejemplo si en el futuro se agrega un campo obligatorio), el frontend no debe desincronizarse — el backend es la única fuente de verdad del criterio, el frontend solo lo muestra.

### Subida de CV como flujo de 2 pasos visible en la UI
1. Seleccionar archivo → pedir URL prefirmada al backend.
2. Subir el archivo directo a S3 con esa URL → confirmar al backend.

La UI muestra un estado de progreso durante el paso 2 (puede tardar según el tamaño del PDF).

**Por qué:** refleja el diseño del backend (`design.md` de `perfiles`): el archivo no pasa por el backend, va directo a S3. La UI necesita manejar explícitamente el estado intermedio "subiendo", no es una sola llamada atómica.

## Riesgos / Trade-offs

- **[Riesgo]** La subida a S3 falla a mitad de camino (ej. se corta la conexión) y la UI queda en estado "subiendo" indefinidamente → **[Mitigación]** timeout explícito en la llamada de subida, con mensaje de error y opción de reintentar.
