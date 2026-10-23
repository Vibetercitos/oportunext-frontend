# gestion-convocatorias Specification

## Purpose
Permitir que un gestor de organización piloto prepare y publique convocatorias con su ubicación e imágenes, las edite mientras sigan abiertas y vea el estado de las suyas.

## Requirements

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

### Requirement: Ubicación de las convocatorias presenciales o híbridas
El sistema SHALL pedir para una convocatoria presencial o híbrida el departamento, la provincia y el distrito (de la división territorial del INEI) y la dirección; SHALL ubicar la dirección en un mapa solo cuando el gestor lo pide con "Ubicar", y SHALL permitir que el gestor ajuste el marcador antes de publicar. El mapa SHALL mostrar la atribución de OpenStreetMap.

#### Scenario: Confirmar ubicación geocodificada
- **WHEN** el gestor elige el distrito, escribe la dirección y pulsa "Ubicar"
- **THEN** la aplicación muestra el marcador en el mapa y el gestor puede moverlo antes de publicar

#### Scenario: Dirección no encontrada
- **WHEN** el servicio de mapas no reconoce la dirección
- **THEN** la aplicación avisa que no la encontró, centra el mapa en el distrito y el gestor coloca el marcador a mano

#### Scenario: Convocatoria virtual
- **WHEN** el gestor marca la convocatoria como virtual
- **THEN** la aplicación no pide ni muestra distrito, dirección ni mapa

### Requirement: Imágenes de la convocatoria
El sistema SHALL permitir agregar una imagen principal y hasta 6 imágenes de galería en formato JPG, PNG o WebP de hasta 5 MB, y quitar cualquiera de ellas. Las imágenes son opcionales para publicar.

#### Scenario: Agregar la imagen principal
- **WHEN** el gestor elige una imagen válida como imagen principal
- **THEN** la aplicación la sube, la muestra en el formulario y en la vista previa

#### Scenario: Imagen no permitida
- **WHEN** el gestor elige un archivo de otro formato o de más de 5 MB
- **THEN** la aplicación no lo sube y explica el formato y el tamaño permitidos

#### Scenario: Galería llena
- **WHEN** la galería ya tiene 6 imágenes
- **THEN** la aplicación no ofrece agregar otra

### Requirement: Editar una convocatoria abierta
El sistema SHALL permitir que el gestor edite un borrador o una convocatoria publicada de su organización, y SHALL impedir la edición de las cerradas por vencimiento o dadas de baja.

#### Scenario: Seguir editando un borrador
- **WHEN** el gestor abre un borrador desde "Mis convocatorias"
- **THEN** la aplicación muestra el formulario con los datos y las imágenes guardados

#### Scenario: Convocatoria cerrada o dada de baja
- **WHEN** el gestor intenta editar una convocatoria cerrada o dada de baja
- **THEN** la aplicación avisa que ya no se puede modificar y no muestra el formulario

### Requirement: Mis convocatorias
El sistema SHALL mostrar al gestor las convocatorias de su organización, de la más reciente a la más antigua, con su estado: borrador, publicada, cerrada o dada de baja.

#### Scenario: Ver mis convocatorias
- **WHEN** el gestor abre "Mis convocatorias"
- **THEN** la aplicación muestra las convocatorias de su organización con su estado y sus fechas

#### Scenario: Sin convocatorias
- **WHEN** la organización todavía no tiene convocatorias
- **THEN** la aplicación invita a crear la primera

### Requirement: Ver el motivo de una baja
El sistema SHALL mostrar al gestor el motivo cuando una convocatoria propia fue dada de baja, sin identificar a quién la denunció si la baja vino de una denuncia.

#### Scenario: Convocatoria dada de baja
- **WHEN** una convocatoria propia fue dada de baja
- **THEN** "Mis convocatorias" la muestra como dada de baja con el motivo, sin identificar a quién la denunció
