# Propuesta: filtro por área académica

## Why

Las becas, másteres y doctorados externos no se podían filtrar por carrera. Los chips de causa (educación, salud…) son de voluntariado: con una beca devuelven 0 resultados, y buscar «salud» por texto solo encuentra los títulos con esa palabra.

El backend ya clasifica cada convocatoria externa por área académica con un modelo entrenado (técnica 2 de IA, [ADR-026](https://github.com/Vibetercitos/oportunext-arquitectura/blob/main/docs/adr/20261210-adr-026-clasificar-convocatorias-por-area-con-un-modelo-entrenado.md); [cambio hermano](https://github.com/Vibetercitos/oportunext-backend/pull/55)). Falta mostrarlo.

## What Changes

- **Chips «Área» en Descubrir**, con 7 opciones: Ingeniería y Tecnología, Ciencias Naturales, Ciencias de la Salud, Agrarias y Alimentos, Ciencias Sociales, Artes y Humanidades, y Abierta a todas las carreras.
  - El filtro va en la URL (`?field=`) y se envía a `GET /opportunities?field=`.
  - Se ocultan cuando el filtro de tipo es solo «Voluntariado».
- **Las causas solo cuando incluyen voluntariados:** si el tipo elegido son solo oportunidades académicas, se ocultan.
- **El área en la tarjeta y en el detalle** de las oportunidades externas.
  - En el detalle, el bloque «Más becas de esta área» lleva a Descubrir con esa área.
  - Sin aviso de «¿No corresponde?»: no hay dónde reportarlo.
- **Pantalla «Áreas» en el panel del administrador**, con la cola de revisión (`GET /admin/opportunities/field-review`). Ahí el administrador corrige el área (`PUT /admin/opportunities/:id/fields`).

## Impact

- `entities/convocatoria`: tipos, nombres y chip de área.
- `pages/buscar-convocatorias`: filtros, página y panel.
- `pages/convocatoria-detalle`.
- `pages/admin-panel`: pantalla nueva y entrada en el menú.
- Fakes de MSW de la búsqueda y del administrador.
- Requiere el backend del PR #55, ya fusionado en `develop`.
