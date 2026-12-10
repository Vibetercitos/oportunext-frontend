# Propuesta: revisión de áreas en tabla

## Why

La pantalla «Áreas» de `add-filtro-area` funciona, pero muestra una tarjeta grande con 7 chips por convocatoria. Es el patrón de «Denuncias». Para una cola que se revisa en serie ocupa mucho espacio, y no se parece a «Convocatorias», la otra pantalla de datos del panel.

La maqueta original era una tabla, y Shamir la prefirió el 10/12/2026.

## What Changes

- **«Revisión de áreas» pasa a tabla**, con el estilo de «Convocatorias»:
  - encabezado con contador mono y chip «Modelo fields-v1»;
  - franja con el aviso de que lo corregido queda como manual.
- **Columnas:** convocatoria (título e id corto), fuente, sugerencia del modelo, confianza (barra y número), área correcta, y «Guardar».
- **Área correcta:** un desplegable, más «+ 2.ª área», que abre un segundo desplegable. Las reglas se cumplen solas: la segunda no ofrece la primera ni «Abierta a todas», y con «Abierta a todas» no hay segunda.
- **Contador** de pendientes en el ítem «Áreas» del menú.
- **Fuera de alcance:** el chip «Umbral». El backend no devuelve el umbral de revisión.

## Impact

- `pages/admin-panel`: `AdminAreasPage`, `AdminShell` (contador) y `field-review.ts`.
- Fake de MSW del administrador: la cola, para el contador.
- Pruebas de `admin-panel.test.tsx`.
- No cambia el backend.
