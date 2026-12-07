# Spec Delta

## ADDED Requirements

### Requirement: Confirmación de detalle mostrado
La interfaz SHALL confirmar una vista solo después de mostrar correctamente el detalle de una oportunidad. Cada apertura, incluida recarga, SHALL generar un evento nuevo; un reintento del mismo envío SHALL conservar el identificador del evento.

#### Scenario: Detalle visible
- **WHEN** el detalle termina de mostrarse
- **THEN** la interfaz envía una confirmación de vista con un `eventId` UUID

#### Scenario: Error o precarga
- **WHEN** el detalle no llega a mostrarse por error, ausencia de datos o precarga
- **THEN** no se envía una confirmación de vista

### Requirement: Salida a sitio oficial
La interfaz SHALL registrar la salida desde una oportunidad externa hacia su sitio oficial y SHALL permitir abrirlo aunque la medición falle.

#### Scenario: Falla del registro
- **WHEN** la persona pulsa el enlace oficial y falla el endpoint de medición
- **THEN** se abre igualmente el sitio oficial

### Requirement: Atribución directa de recomendación
La interfaz SHALL enviar `source: recommendation` y `recommendationId` al postular únicamente durante el recorrido directo desde una recomendación abierta. SHALL NOT conservar ese origen para una visita posterior desde búsqueda o enlace compartido.

#### Scenario: Postulación directa
- **WHEN** un voluntario abre una tarjeta recomendada, el clic queda registrado y postula desde ese detalle
- **THEN** la petición de postulación incluye el ID de esa recomendación

#### Scenario: Regreso desde búsqueda
- **WHEN** el voluntario abre después la misma convocatoria desde búsqueda
- **THEN** la postulación no lleva el ID de la recomendación anterior

#### Scenario: Clic no registrado
- **WHEN** falla el registro del clic de la recomendación
- **THEN** el detalle se abre igualmente y una eventual postulación usa `source: direct`
