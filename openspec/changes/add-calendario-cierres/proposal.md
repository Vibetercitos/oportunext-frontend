# Propuesta: calendario de cierres

## Why

Los estudiantes planifican sus postulaciones a becas por fecha de cierre. Hoy la búsqueda las muestra por publicación, sin una vista de fechas. Además, el detalle de una oportunidad externa mostraba «Cupos por confirmar», que no aplica a becas de otras instituciones.

## What Changes

- Nueva vista **Calendario** en Descubrir, junto a Lista y Mapa (`?view=calendario&mes=AAAA-MM`). Muestra el mes en una grilla de días y una agenda con lo que cierra cada día, con navegación de mes anterior y siguiente. Respeta los filtros. Al entrar desde otra vista sin tipo elegido, empieza con «Beca».
- Usa `deadlineFrom`/`deadlineTo` del backend ([cambio hermano](https://github.com/Vibetercitos/oportunext-backend/pull/35)).
- El detalle de una oportunidad externa ya no muestra cupos.

## Impact

- `pages/buscar-convocatorias` (filtros, página y `DeadlineCalendar`), `pages/convocatoria-detalle` y el fake MSW de búsqueda.
- Requiere el backend con `deadlineFrom`/`deadlineTo`.
