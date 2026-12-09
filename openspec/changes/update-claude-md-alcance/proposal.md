# Proposal

## Why

El `CLAUDE.md` es el contexto con el que la IA escribe el frontend, y quedó atrás del producto, una deriva entre la documentación y el sistema (ADR-022):

- dice que el Matching IA, la ingesta automática y las métricas están «fuera del MVP 1», cuando las tres ya existen (recomendaciones, convocatorias externas y RF-11);
- las pantallas por rol no incluyen el calendario de cierres, las recomendaciones, la guía de primeros pasos, el perfil de la organización ni las métricas;
- exige slices en inglés, pero varios quedaron en español, y Steiger no revisa el idioma.

## What Changes

- «Roles y pantallas» refleja lo que hay hoy, y el único pendiente declarado es LinkedIn (RF-12).
- «Idioma del código» registra los slices en español como deuda conocida, para que la IA no copie ese patrón. El renombre queda para otro cambio.
- Solo documentación: sin cambios de código ni de comportamiento (`skip_specs`).
