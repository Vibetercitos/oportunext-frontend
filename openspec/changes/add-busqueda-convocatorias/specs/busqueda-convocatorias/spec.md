# Spec Delta

## Purpose

Dejar que el voluntario encuentre convocatorias por texto, filtros y ubicación, las vea en lista o mapa, y acceda al detalle de cada una.

## ADDED Requirements

### Requirement: Lista de convocatorias con búsqueda y filtros
El sistema SHALL mostrar las convocatorias publicadas y vigentes, de la más reciente a la más antigua, y SHALL permitir buscar por texto y filtrar por área, modalidad, horario y fecha, combinando varios filtros.

#### Scenario: Lista sin filtros
- **WHEN** el voluntario abre "Buscar convocatorias" sin aplicar filtros
- **THEN** la aplicación muestra las convocatorias publicadas y vigentes, de la más reciente a la más antigua

#### Scenario: Filtros combinados
- **WHEN** el voluntario aplica más de un filtro
- **THEN** la aplicación muestra solo las convocatorias que cumplen todos

### Requirement: Filtro por ubicación
El sistema SHALL permitir elegir departamento y, opcionalmente, provincia y distrito, y SHALL permitir incluir convocatorias virtuales con una opción explícita.

#### Scenario: Filtrar por departamento
- **WHEN** el voluntario elige un departamento
- **THEN** la aplicación muestra las convocatorias presenciales o híbridas de ese departamento, más las virtuales solo si marcó "incluir virtuales"

### Requirement: "Cerca de mí"
El sistema SHALL pedir permiso de ubicación al navegador al activar "cerca de mí", SHALL usar el distrito del perfil si no se concede el permiso, y SHALL permitir elegir un radio de 5, 10, 25 o 50 km, mostrando la distancia de cada convocatoria.

#### Scenario: Con permiso del navegador
- **WHEN** el voluntario activa "cerca de mí" y concede el permiso de ubicación
- **THEN** la aplicación ordena las convocatorias por distancia desde su ubicación actual, sin guardarla

#### Scenario: Sin permiso del navegador
- **WHEN** el voluntario activa "cerca de mí" y no concede el permiso
- **THEN** la aplicación usa el distrito de su perfil como referencia

### Requirement: Vista de mapa
El sistema SHALL permitir alternar entre la vista de lista y la de mapa manteniendo los mismos filtros, mostrando cada convocatoria como un marcador con un resumen al tocarlo.

#### Scenario: Cambiar a vista de mapa
- **WHEN** el voluntario cambia de lista a mapa
- **THEN** la aplicación muestra los mismos resultados como marcadores, y al tocar uno muestra su resumen con acceso al detalle

### Requirement: Detalle de una convocatoria
El sistema SHALL mostrar toda la información de una convocatoria, su ubicación en el mapa si la tiene, su distancia al voluntario cuando esté disponible, y accesos a postular y a denunciar.

#### Scenario: Ver el detalle
- **WHEN** el voluntario abre una convocatoria desde la lista o el mapa
- **THEN** la aplicación muestra toda su información, ubicación y distancia si corresponde

### Requirement: Denunciar una convocatoria
El sistema SHALL permitir denunciar una convocatoria desde su detalle, eligiendo un motivo (información falsa o engañosa, cobro de dinero, contenido inapropiado, ya no vigente, u otro con comentario), y SHALL indicar si el voluntario ya la denunció antes.

#### Scenario: Denuncia exitosa
- **WHEN** el voluntario elige un motivo y confirma la denuncia
- **THEN** la aplicación confirma que quedó registrada y deshabilita volver a denunciar esa convocatoria

#### Scenario: Convocatoria ya denunciada por este voluntario
- **WHEN** el voluntario abre el detalle de una convocatoria que ya denunció
- **THEN** la aplicación muestra que ya la denunció, sin ofrecer denunciarla de nuevo
