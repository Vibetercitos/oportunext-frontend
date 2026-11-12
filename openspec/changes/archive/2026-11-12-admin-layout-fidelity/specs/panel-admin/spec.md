# Spec Delta

## ADDED Requirements

### Requirement: Distribución del detalle de usuarios
El sistema SHALL mantener la barra lateral, la lista y el detalle en columnas sin superposición en escritorio. SHALL presentar cuenta y actividad en dos tarjetas paralelas, con auditoría debajo. SHALL mostrar nombre y ubicación reales cuando existan, y el correo como alternativa.

#### Scenario: Correo largo
- **WHEN** una fila contiene un correo más largo que la columna de lista
- **THEN** el texto se trunca y no desplaza ni cubre el detalle

#### Scenario: Detalle de usuario
- **WHEN** el administrador selecciona un usuario
- **THEN** ve encabezado con nombre, rol, estado y acción; cuenta y actividad lado a lado; y auditoría debajo

### Requirement: Distribución del detalle de organizaciones
El sistema SHALL mantener lista y detalle sin superposición, mostrar ubicación y recuento reales en la lista, y presentar gestores y convocatorias lado a lado en escritorio.

#### Scenario: Detalle de organización
- **WHEN** el administrador selecciona una organización
- **THEN** ve el encabezado, tres métricas y dos tarjetas de contenido distribuidas como en la referencia
