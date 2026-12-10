# Tareas

- [x] 1.1 `field-review.ts`: `SOURCE_LABEL` y formato de la confianza con coma decimal. Datos: fuente y confianza vienen del backend.
- [x] 1.2 `AdminAreasPage` en tabla con el esqueleto de «Convocatorias» (D1): encabezado con contador y chip del modelo, franja con el aviso, columnas, barra de confianza (D3) y fila vacía.
- [x] 1.3 Área correcta con desplegable principal y «+ 2.ª área» (D2); «Guardar» envía 1 o 2 áreas y quita la fila. Datos: la selección es estado local hasta guardar.
- [x] 1.4 Contador de pendientes en el ítem «Áreas» de `AdminShell` (D5), y la cola vacía por defecto en el fake de MSW del administrador.
- [x] 2.1 Pruebas de componentes (Vitest Browser Mode + MSW) en `admin-panel.test.tsx`: tabla con fuente, sugerencia y confianza; guardar con dos áreas; con «Abierta a todas» no hay segunda; la segunda no ofrece la primera; cola vacía.
- [x] 2.2 `tsc`, `oxlint`, `steiger`, `npm test` y `vite build` en verde.
- [x] 3.1 En Railway `development`, después de fusionar: la tabla se ve como «Convocatorias» y el contador del menú coincide con la cola.
  - Hecho el 10/12/2026 en `development`:
    - la tabla se ve como «Convocatorias»;
    - el contador del menú (2) coincide con la cola;
    - la fuente se corrigió en #51 y el texto en #52.
