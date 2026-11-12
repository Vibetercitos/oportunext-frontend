# postulaciones Specification

## Purpose
Permitir que el voluntario postule a una convocatoria y siga el estado de sus postulaciones.

## Requirements

### Requirement: Postular desde el detalle de una convocatoria
El sistema SHALL mostrar un botón "Postular" en el detalle de una convocatoria y SHALL pedir confirmación antes de enviar la postulación.

#### Scenario: Postulación exitosa
- **WHEN** el voluntario confirma postular a una convocatoria a la que no postuló antes, con el perfil completo
- **THEN** la aplicación confirma que quedó *enviada* y aparece en "Mis postulaciones"

#### Scenario: Perfil incompleto
- **WHEN** el voluntario con el perfil incompleto intenta postular
- **THEN** la aplicación lo lleva a completar el perfil antes de permitir postular

#### Scenario: Ya postuló a esta convocatoria
- **WHEN** el voluntario abre el detalle de una convocatoria a la que ya postuló
- **THEN** la aplicación muestra que ya postuló, sin ofrecer postular de nuevo

### Requirement: Mis postulaciones
El sistema SHALL mostrar al voluntario la lista de sus postulaciones con estado, título, organización y categoría de cada convocatoria y un enlace a su detalle.

#### Scenario: Ver mis postulaciones
- **WHEN** el voluntario abre "Mis postulaciones"
- **THEN** la aplicación muestra cada una con su estado actual, título, organización y categoría

#### Scenario: Abrir detalle desde una postulación
- **WHEN** el voluntario abre una convocatoria desde "Mis postulaciones"
- **THEN** llega a su detalle, que muestra ubicación, descripción, galería de fotos, fechas o cronograma y cupos disponibles

### Requirement: Retirar una postulación
El sistema SHALL permitir retirar una postulación propia mientras está *enviada* o *en revisión*, y SHALL ocultar esa acción cuando ya está *aceptada* o *rechazada*.

#### Scenario: Retiro exitoso
- **WHEN** el voluntario retira una postulación en estado *enviada* o *en revisión*
- **THEN** la aplicación la muestra como *retirada*

#### Scenario: Postulación ya resuelta
- **WHEN** una postulación está *aceptada* o *rechazada*
- **THEN** la aplicación no ofrece la opción de retirarla
