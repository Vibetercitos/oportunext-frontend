# Spec Delta

## MODIFIED Requirements

### Requirement: Preparar y publicar una convocatoria
El sistema SHALL mostrar un formulario para registrar título, descripción, requisitos, categoría, habilidades deseadas, modalidad, horario, franjas horarias (mañanas, tardes o noches entre semana, y fines de semana), fecha de inicio, fecha de cierre y cupos, con una vista previa de cómo la verán los voluntarios; SHALL permitir guardarla como borrador en cualquier momento y SHALL publicarla al instante al confirmar.

#### Scenario: Publicación exitosa
- **WHEN** el gestor completa los datos obligatorios y pulsa "Publicar convocatoria"
- **THEN** la aplicación la publica y la muestra como publicada en "Mis convocatorias"

#### Scenario: Guardar un borrador
- **WHEN** el gestor escribe solo el título y pulsa "Guardar borrador"
- **THEN** la aplicación guarda la convocatoria como borrador y la muestra en "Mis convocatorias" con la opción de seguir editando

#### Scenario: Datos obligatorios incompletos
- **WHEN** el gestor intenta publicar sin algún dato obligatorio, incluida al menos una franja horaria
- **THEN** la aplicación no la publica y señala en el formulario cada dato que falta

#### Scenario: Fechas inválidas
- **WHEN** la fecha de cierre es anterior a la de inicio o ya pasó
- **THEN** la aplicación no la publica y señala el error en la fecha de cierre
