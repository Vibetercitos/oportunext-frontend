# Diseño

La tabla conserva paginación de servidor y las acciones existentes de baja y CSV. Búsqueda, vistas y orden se aplican a la página cargada y se indica su alcance. La fila y su acción de vista llevan a `/admin/opportunities/:id`; el detalle solicita la convocatoria individual a la API administrativa para admitir borradores y bajas. Los controles sin transición de estado soportada no se presentan como acciones ejecutables.
