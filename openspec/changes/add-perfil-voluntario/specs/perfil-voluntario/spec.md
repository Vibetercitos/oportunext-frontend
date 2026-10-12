# Spec Delta

## Purpose

Permitir que el voluntario complete y edite su perfil, y vea con claridad si le falta algo para poder postular.

## ADDED Requirements

### Requirement: Formulario de perfil
El sistema SHALL mostrar un formulario donde el voluntario guarda habilidades, intereses, experiencia, disponibilidad horaria, modalidad preferida y ubicación aproximada (departamento, provincia, distrito).

#### Scenario: Guardar el perfil
- **WHEN** el voluntario completa el formulario y lo guarda
- **THEN** la aplicación confirma el guardado y refleja los nuevos datos

### Requirement: Subida de CV en PDF
El sistema SHALL permitir subir un archivo PDF como CV, reemplazar uno ya subido, y SHALL rechazar en el cliente un archivo que no sea PDF antes de enviarlo.

#### Scenario: Subir o reemplazar el CV
- **WHEN** el voluntario selecciona un archivo PDF
- **THEN** la aplicación lo sube y lo muestra como el CV vigente del perfil

#### Scenario: Archivo no soportado
- **WHEN** el voluntario selecciona un archivo que no es PDF
- **THEN** la aplicación lo rechaza antes de intentar subirlo y explica por qué

### Requirement: Indicador de perfil completo
El sistema SHALL mostrar si el perfil está completo o incompleto, según lo que informe el backend, y SHALL indicar qué falta cuando está incompleto.

#### Scenario: Perfil incompleto
- **WHEN** al voluntario le falta ubicación, disponibilidad o modalidad
- **THEN** la aplicación muestra el perfil como incompleto y señala esos campos

#### Scenario: Perfil completo
- **WHEN** el voluntario ya guardó ubicación, disponibilidad y modalidad
- **THEN** la aplicación muestra el perfil como completo, aunque falten habilidades, intereses, experiencia o CV

### Requirement: Edición del perfil
El sistema SHALL permitir editar cualquier dato ya guardado del perfil, incluido el CV.

#### Scenario: Editar un dato guardado
- **WHEN** el voluntario cambia un dato ya guardado y lo confirma
- **THEN** la aplicación guarda el nuevo valor
