## MODIFIED Requirements

### Requirement: Gestión de convocatorias
El sistema SHALL mostrar una tabla paginada de convocatorias con distribución de encabezado, vistas, filtros, barra de selección, columnas, estados y acciones acorde con la referencia visual. SHALL permitir buscar y ordenar la página mostrada, filtrar por estado en la API, exportar filas visibles o seleccionadas, dar de baja convocatorias publicadas y abrir el detalle administrativo desde el título o la acción de vista.

#### Scenario: Baja directa
- **WHEN** el administrador da de baja una convocatoria sin que exista una denuncia
- **THEN** la aplicación pide el motivo y confirma la baja

#### Scenario: Cambiar de página de convocatorias
- **WHEN** el administrador usa la paginación
- **THEN** la aplicación solicita la página correspondiente y conserva el filtro de estado

#### Scenario: Baja de convocatorias seleccionadas
- **WHEN** el administrador selecciona convocatorias publicadas e indica un motivo común
- **THEN** la aplicación solicita la baja de cada una e informa cuántas se actualizaron

#### Scenario: Abrir detalle administrativo
- **WHEN** el administrador abre una convocatoria de cualquier estado desde la tabla
- **THEN** la aplicación muestra su detalle real sin depender de una ruta reservada al voluntario

#### Scenario: Acciones de selección
- **WHEN** el administrador selecciona una o más filas
- **THEN** ve la cantidad seleccionada y las acciones disponibles para esas filas
