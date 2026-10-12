# Perfil Voluntario Specification

## Purpose

Permitir que el voluntario complete y edite su perfil de postulante, gestione CV e imágenes, y vea con claridad si le falta algo para poder postular.

## Requirements

### Requirement: Formulario de perfil
El sistema SHALL mostrar un formulario donde el voluntario guarda nombres, apellidos, tipo y número de documento, fecha de nacimiento, ubicación aproximada, habilidades, intereses, experiencia, bio y disponibilidad.

El formulario SHALL NOT incluir modalidad preferida.

#### Scenario: Guardar el perfil
- **WHEN** el voluntario completa el formulario y lo guarda
- **THEN** la aplicación confirma el guardado y refleja los nuevos datos

#### Scenario: Mínimos obligatorios
- **WHEN** el voluntario intenta guardar sin nombres, apellidos, tipo de documento o número de documento
- **THEN** la aplicación muestra los errores antes de enviar

### Requirement: Subida de CV en PDF
El sistema SHALL permitir subir un archivo PDF como CV, reemplazar uno ya subido, y SHALL rechazar en el cliente un archivo que no sea PDF antes de enviarlo.

#### Scenario: Subir o reemplazar el CV
- **WHEN** el voluntario selecciona un archivo PDF
- **THEN** la aplicación lo sube y lo muestra como el CV vigente del perfil

#### Scenario: Archivo no soportado
- **WHEN** el voluntario selecciona un archivo que no es PDF
- **THEN** la aplicación lo rechaza antes de intentar subirlo y explica por qué

### Requirement: Subida de imágenes
El sistema SHALL permitir subir foto de perfil, foto de banner y galería de fotos.

#### Scenario: Subir foto de perfil
- **WHEN** el voluntario selecciona una imagen válida para foto de perfil
- **THEN** la aplicación la sube y actualiza el indicador de completitud según la respuesta del backend

### Requirement: Indicador de perfil completo
El sistema SHALL mostrar si el perfil está completo o incompleto, según lo que informe el backend, y SHALL indicar qué falta cuando está incompleto.

#### Scenario: Perfil incompleto
- **WHEN** el backend devuelve `isComplete = false`
- **THEN** la aplicación muestra el perfil como incompleto y señala `missingFields`

#### Scenario: Perfil completo
- **WHEN** el backend devuelve `isComplete = true`
- **THEN** la aplicación muestra el perfil como completo aunque falten banner, galería o CV

### Requirement: Edición del perfil
El sistema SHALL permitir editar cualquier dato ya guardado del perfil, incluido CV e imágenes.

#### Scenario: Editar un dato guardado
- **WHEN** el voluntario cambia un dato ya guardado y lo confirma
- **THEN** la aplicación guarda el nuevo valor
