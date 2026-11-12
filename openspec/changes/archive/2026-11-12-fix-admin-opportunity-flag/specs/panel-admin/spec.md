## ADDED Requirements

### Requirement: Acción visible de baja directa en la tabla
El sistema SHALL mostrar el formulario de baja en el área visible de la pantalla cuando el administrador pulse la bandera de una convocatoria publicada, incluso si la tabla tiene muchas filas.

#### Scenario: Bandera en una tabla larga
- **WHEN** el administrador pulsa la bandera de una fila y hay más filas debajo
- **THEN** ve inmediatamente un diálogo con la convocatoria y el campo obligatorio para el motivo

#### Scenario: Confirmación de la baja
- **WHEN** el administrador indica un motivo y confirma
- **THEN** se solicita la baja y se muestra el resultado actualizado
