# Diseño: revisión de áreas en tabla

## Decisiones

- **D1. Mismo esqueleto que «Convocatorias».** Se copian las clases del encabezado (`header` de 68 px con borde inferior, título en `text-[25px]` y contador mono `bg-paper`), de la franja de 52 px y de la tabla (`min-w-[900px]`, encabezados `text-xs font-bold text-faint` y filas con `border-b border-line hover:bg-paper/60`). Así la pantalla se ve del mismo panel.
- **D2. Desplegables en vez de chips.** Un `select` para el área principal y, con «+ 2.ª área», otro para la segunda, con la opción «Sin segunda». Las opciones de la segunda excluyen la primera y `any_field`. Si la principal es `any_field`, no se muestra la segunda. Las reglas quedan en la estructura y no hacen falta mensajes de error.
- **D3. Confianza.** Barra de 64 px en ámbar (`bg-warning`), proporcional a la confianza, con el número en mono y coma decimal (`0,17`). Si la confianza es `null`, dice «Reglas».
- **D4. Fuente.** Nombre amigable del código de la API: `fundacion-carolina` → Fundación Carolina (los códigos del backend mezclan guion y guion bajo), `daad` → DAAD, `erasmus_mundus` → Erasmus Mundus, `pronabec` → PRONABEC, `prociencia` → PROCIENCIA. Un código desconocido se muestra tal cual.
- **D5. Contador del menú.** `AdminShell` suma `fieldReviewQueue(1, 1).total` a los contadores que ya pide. El fake de MSW del administrador responde la cola vacía por defecto, para que las demás pruebas del panel no tengan peticiones sin manejar.

## Datos

- **Del backend:** la cola de revisión (`GET /admin/opportunities/field-review`): título, institución, fuente, sugerencia, confianza y versión del modelo.
- **Estado local:** la selección de cada fila, hasta guardar.
