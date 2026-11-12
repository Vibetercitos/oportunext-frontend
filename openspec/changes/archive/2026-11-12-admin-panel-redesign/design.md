# Design

## Datos

Las listas de organizaciones, usuarios y convocatorias se paginan con `page` y `pageSize` de la API. La bandeja de denuncias se pagina en el cliente porque `GET /admin/reports` devuelve grupos completos. Los filtros y búsquedas locales se identifican como búsqueda en la página cargada; los totales globales provienen del campo `total` de la API. No se muestran métricas que la API no provee.

## UI

`AdminShell` ofrece una barra lateral adaptable. Organizaciones y usuarios muestran selector a la izquierda y detalle a la derecha. Convocatorias usa tabla con filtros, búsqueda local, estado, organización, cierre y acciones. Denuncias conserva el agrupamiento y muestra motivos, comentarios y resolución en un panel de detalle. Un componente de paginación compartido mantiene el comportamiento consistente.

La tabla permite seleccionar filas de la página, exportarlas a CSV y dar de baja varias publicadas con un motivo común. La baja usa el endpoint individual para cada fila y confirma cuántas operaciones terminaron correctamente.

## Acciones

Los botones de baja y resolución requieren motivo. Tras una mutación, se actualiza el listado o el registro afectado y se confirma el resultado. Los controles no soportados por la API no se muestran como si funcionaran.
