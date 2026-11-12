# panel-admin Specification

## Purpose
Darle al administrador una vista única para gestionar organizaciones, convocatorias y usuarios, y revisar denuncias — gestión posterior sobre lo que ya existe, nunca aprobación previa a publicar.

## Requirements

### Requirement: Alta de organización y gestor
El sistema SHALL mostrar un formulario para que el administrador dé de alta una organización piloto junto con la cuenta de su gestor.

#### Scenario: Alta exitosa
- **WHEN** el administrador completa los datos de la organización y su gestor
- **THEN** la aplicación confirma la creación y el gestor queda con el flujo de set password pendiente

### Requirement: Gestión de organizaciones
El sistema SHALL mostrar la lista de organizaciones con su estado y sus gestores, y SHALL permitir activar o desactivar una.

#### Scenario: Desactivar una organización
- **WHEN** el administrador desactiva una organización
- **THEN** la aplicación la muestra como desactivada y lo confirma

### Requirement: Gestión de convocatorias
El sistema SHALL mostrar todas las convocatorias, de cualquier estado, con su organización y sus denuncias si tiene, y SHALL permitir dar de baja una directamente, sin que exista una denuncia previa.

#### Scenario: Baja directa
- **WHEN** el administrador da de baja una convocatoria sin que exista una denuncia
- **THEN** la aplicación pide el motivo y confirma la baja

### Requirement: Gestión de usuarios
El sistema SHALL mostrar la lista de voluntarios y gestores con su estado, y SHALL permitir activar o desactivar una cuenta.

#### Scenario: Desactivar un usuario
- **WHEN** el administrador desactiva la cuenta de un usuario
- **THEN** la aplicación la muestra como desactivada y lo confirma

#### Scenario: Ver registro de auditoría de un usuario
- **WHEN** el administrador abre el detalle de un usuario
- **THEN** la aplicación muestra los eventos relacionados con ese usuario, con fecha, actor, acción, recurso y resultado

### Requirement: Revisión de denuncias
El sistema SHALL mostrar las convocatorias con denuncias pendientes, agrupadas, con la cantidad y los motivos, sin identificar a quién denunció, y SHALL permitir desestimar o confirmar cada una.

#### Scenario: Resolver una denuncia
- **WHEN** el administrador desestima o confirma una denuncia
- **THEN** la aplicación actualiza el estado de la convocatoria y la quita de la bandeja de pendientes

### Requirement: Acceso restringido al rol administrador
El sistema SHALL mostrar el panel de administración solo cuando la sesión activa tiene rol `administrador`.

#### Scenario: Acceso de otro rol
- **WHEN** una sesión con rol `voluntario` o `gestor` intenta acceder al panel de administración
- **THEN** la aplicación no lo muestra en el menú ni permite acceder a la ruta
