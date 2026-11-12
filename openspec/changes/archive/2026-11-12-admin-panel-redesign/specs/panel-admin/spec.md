# Spec Delta

## MODIFIED Requirements

### Requirement: Gestión de organizaciones
El sistema SHALL mostrar una lista paginada de organizaciones con su estado y gestores, SHALL permitir seleccionar una para ver su detalle y SHALL permitir dar de alta, activar o desactivar una organización. Los datos visibles SHALL proceder de la API.

#### Scenario: Desactivar una organización
- **WHEN** el administrador desactiva una organización
- **THEN** la aplicación la muestra como desactivada y lo confirma

#### Scenario: Cambiar de página de organizaciones
- **WHEN** el administrador avanza o retrocede en el listado
- **THEN** la aplicación solicita esa página a la API y muestra el total real

### Requirement: Gestión de convocatorias
El sistema SHALL mostrar una tabla paginada de convocatorias de cualquier estado, con organización, cierre y denuncias pendientes conocidas, y SHALL permitir dar de baja una directamente o varias publicadas seleccionadas. SHALL permitir exportar a CSV las filas seleccionadas o la página visible. La búsqueda y orden locales SHALL actuar sobre la página mostrada.

#### Scenario: Baja directa
- **WHEN** el administrador da de baja una convocatoria sin que exista una denuncia
- **THEN** la aplicación pide el motivo y confirma la baja

#### Scenario: Cambiar de página de convocatorias
- **WHEN** el administrador usa la paginación
- **THEN** la aplicación solicita la página correspondiente y conserva el filtro de estado

#### Scenario: Baja de convocatorias seleccionadas
- **WHEN** el administrador selecciona convocatorias publicadas e indica un motivo común
- **THEN** la aplicación solicita la baja de cada una e informa cuántas se actualizaron

### Requirement: Gestión de usuarios
El sistema SHALL mostrar una lista paginada de voluntarios y gestores con su estado y un detalle del usuario seleccionado, y SHALL permitir activar o desactivar una cuenta. El detalle SHALL mostrar solo campos obtenidos de la API.

#### Scenario: Desactivar un usuario
- **WHEN** el administrador desactiva la cuenta de un usuario
- **THEN** la aplicación la muestra como desactivada y lo confirma

#### Scenario: Ver registro de auditoría de un usuario
- **WHEN** el administrador abre el detalle de un usuario
- **THEN** la aplicación muestra los eventos relacionados con ese usuario, con fecha, actor, acción, recurso y resultado

#### Scenario: Cambiar de página de usuarios
- **WHEN** el administrador avanza en el listado filtrado por rol
- **THEN** la aplicación solicita esa página de la API y actualiza la selección visible

### Requirement: Revisión de denuncias
El sistema SHALL mostrar las convocatorias con denuncias pendientes, agrupadas, con cantidad y motivos, sin identificar a quien denunció, y SHALL permitir desestimar o confirmar cada una. La lista de grupos SHALL ser paginada en el cliente.

#### Scenario: Resolver una denuncia
- **WHEN** el administrador desestima o confirma una denuncia
- **THEN** la aplicación actualiza el estado de la convocatoria y la quita de la bandeja de pendientes

#### Scenario: Cambiar de página de denuncias
- **WHEN** hay más grupos de denuncias que los visibles en una página
- **THEN** la aplicación ofrece controles para avanzar y retroceder sin perder el total pendiente
