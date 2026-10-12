# Design

## Context

Depende de `autenticacion` (rol `gestor`) y `gestion-convocatorias` (se accede desde una convocatoria propia). Consume `postulaciones` de `oportunext-backend`.

## Goals / Non-Goals

**Goals:**
- Reutilizar la entidad `postulacion` ya definida en la capability `postulaciones` (frontend) en vez de duplicar el modelo.

**Non-Goals:**
- Comparar o rankear postulantes entre sí (eso es Matching IA, MVP 2).

## Decisions

### Ubicación en FSD
- Reutiliza `entities/postulacion` de la capability `postulaciones`.
- `features/revisar-postulante`: ver perfil + CV de un postulante.
- `features/cambiar-estado-postulacion`: la acción de cambiar estado.
- `pages/postulantes-de-convocatoria`.

### Visualización del CV embebida, no forzar descarga
El CV (PDF) se muestra en un visor embebido dentro de la pantalla en vez de obligar a descargarlo para verlo.

**Por qué:** mejor experiencia para el gestor que revisa varios postulantes seguidos — no tiene que salir de la pantalla ni gestionar archivos descargados. Es una preferencia de UX, no una restricción del spec.

## Riesgos / Trade-offs

- **[Riesgo]** El visor de PDF embebido puede no soportar todos los navegadores por igual → **[Mitigación]** siempre se ofrece también el enlace directo de descarga como alternativa.
