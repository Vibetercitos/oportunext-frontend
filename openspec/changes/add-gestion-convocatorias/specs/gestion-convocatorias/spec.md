# Spec Delta

## Purpose

Permitir que un gestor de organización piloto publique convocatorias con su ubicación y vea el estado de las suyas.

## ADDED Requirements

### Requirement: Publicar una convocatoria
El sistema SHALL mostrar un formulario para registrar título, descripción, requisitos, área, modalidad, horario, fechas, cupos y perfil buscado, y SHALL publicarla al instante al confirmar.

#### Scenario: Publicación exitosa
- **WHEN** el gestor completa los datos obligatorios y confirma
- **THEN** la aplicación la publica y la muestra como visible de inmediato en "Mis convocatorias"

#### Scenario: Datos obligatorios incompletos
- **WHEN** el gestor intenta publicar sin algún dato obligatorio
- **THEN** la aplicación lo impide y señala qué falta

### Requirement: Ubicación con geocodificación
El sistema SHALL geocodificar la dirección escrita para una convocatoria presencial o híbrida y mostrarla en un mapa, y SHALL permitir que el gestor confirme o ajuste el marcador antes de publicar.

#### Scenario: Confirmar ubicación geocodificada
- **WHEN** el gestor escribe una dirección y el sistema la ubica en el mapa
- **THEN** el gestor puede confirmarla o mover el marcador antes de publicar

#### Scenario: Convocatoria virtual
- **WHEN** el gestor marca la convocatoria como virtual
- **THEN** la aplicación no pide ni muestra campo de dirección

### Requirement: Mis convocatorias
El sistema SHALL mostrar al gestor la lista de las convocatorias de su organización con su estado actual.

#### Scenario: Ver mis convocatorias
- **WHEN** el gestor abre "Mis convocatorias"
- **THEN** la aplicación muestra las convocatorias de su organización con su estado

### Requirement: Ver el motivo de una baja
El sistema SHALL mostrar al gestor el motivo cuando una convocatoria propia fue dada de baja, sin mostrar quién la denunció si la baja vino de una denuncia.

#### Scenario: Convocatoria dada de baja
- **WHEN** el gestor abre una convocatoria propia que fue dada de baja
- **THEN** la aplicación muestra el motivo, sin identificar a quién la denunció
