# Revisión de Postulantes Specification

## Purpose

Permitir que el gestor revise a quienes postularon a sus convocatorias y decida sobre cada postulación.

## Requirements

### Requirement: Lista de postulantes de una convocatoria
El sistema SHALL mostrar, para una convocatoria propia, la lista de sus postulantes con su perfil y su CV.

#### Scenario: Ver postulantes
- **WHEN** el gestor abre una convocatoria propia publicada
- **THEN** la aplicación muestra la lista de postulantes con su perfil y CV

### Requirement: Cambiar el estado de una postulación
El sistema SHALL permitir cambiar el estado de una postulación a *en revisión*, *aceptada* o *rechazada*, y SHALL confirmar que el voluntario será notificado.

#### Scenario: Cambiar estado
- **WHEN** el gestor cambia el estado de una postulación de su convocatoria
- **THEN** la aplicación lo guarda y refleja el nuevo estado en la lista
