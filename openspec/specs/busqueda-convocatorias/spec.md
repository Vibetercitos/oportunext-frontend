# busqueda-convocatorias Specification

## Purpose
Dejar que el voluntario encuentre convocatorias por texto, filtros y ubicación, las vea en lista o mapa, y acceda al detalle de cada una.

## Requirements

### Requirement: Lista de convocatorias con búsqueda y filtros
El sistema SHALL mostrar las convocatorias publicadas y vigentes, de la más reciente a la más antigua, y SHALL permitir buscar por texto y filtrar por categoría, modalidad y franja horaria ("Cuándo"), combinando varios filtros. Los filtros SHALL quedar en la dirección de la página.

#### Scenario: Lista sin filtros
- **WHEN** el voluntario abre "Buscar convocatorias" sin aplicar filtros
- **THEN** la aplicación muestra las convocatorias publicadas y vigentes, de la más reciente a la más antigua, y cuántas son

#### Scenario: Filtros combinados
- **WHEN** el voluntario aplica más de un filtro
- **THEN** la aplicación muestra solo las convocatorias que cumplen todos

#### Scenario: Sin resultados
- **WHEN** ninguna convocatoria cumple los filtros
- **THEN** la aplicación lo dice y ofrece limpiar los filtros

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
- **THEN** la aplicación usa el distrito de su perfil como referencia y lo indica

#### Scenario: Sin permiso y sin distrito en el perfil
- **WHEN** el voluntario activa "cerca de mí" sin conceder el permiso y su perfil no tiene distrito
- **THEN** la aplicación explica que puede compartir su ubicación o completar su perfil, con un enlace a su perfil

### Requirement: Vista de mapa
El sistema SHALL permitir alternar entre la vista de lista y la de mapa manteniendo los mismos filtros, mostrando cada convocatoria con ubicación como un marcador del color de su categoría, con un resumen al elegirlo. El mapa SHALL mostrar la atribución de OpenStreetMap.

#### Scenario: Cambiar a vista de mapa
- **WHEN** el voluntario cambia de lista a mapa
- **THEN** la aplicación muestra los mismos resultados como marcadores, y al elegir uno muestra su resumen con acceso al detalle

### Requirement: Detalle de una convocatoria
El sistema SHALL mostrar la información pública de una convocatoria: imágenes, datos, organización, habilidades, requisitos, ubicación en el mapa si la tiene y la distancia al voluntario cuando esté disponible.

#### Scenario: Ver el detalle
- **WHEN** el voluntario abre una convocatoria desde la lista o el mapa
- **THEN** la aplicación muestra toda su información, su ubicación y su distancia si corresponde

#### Scenario: Convocatoria que ya no está disponible
- **WHEN** el voluntario abre una convocatoria que se cerró, fue dada de baja o no existe
- **THEN** la aplicación avisa que ya no está disponible y ofrece volver a la búsqueda

### Requirement: Recomendadas para ti
La aplicación SHALL mostrar al voluntario, en la búsqueda sin filtros y en la vista de lista, una sección "Recomendadas para ti" con las convocatorias que recomienda el backend, cada una con su porcentaje de afinidad, sus razones y sus advertencias.

#### Scenario: Ver recomendaciones
- **WHEN** el voluntario entra a "Descubrir" sin filtros y el backend devuelve recomendaciones
- **THEN** la aplicación muestra la sección "Recomendadas para ti" con cada convocatoria, su afinidad, sus razones y sus advertencias

#### Scenario: Perfil incompleto
- **WHEN** el backend responde con un aviso de perfil incompleto o sin recomendaciones por falta de perfil
- **THEN** la aplicación muestra ese aviso con un enlace a "Mi perfil"

#### Scenario: Búsqueda con filtros
- **WHEN** el voluntario aplica un filtro o escribe una búsqueda
- **THEN** la sección "Recomendadas para ti" deja de mostrarse

#### Scenario: Recomendaciones no disponibles
- **WHEN** la petición de recomendaciones falla
- **THEN** la aplicación no muestra la sección y la búsqueda funciona igual

### Requirement: Clic en una recomendación
La aplicación SHALL avisar al backend cuando el voluntario abre una convocatoria desde "Recomendadas para ti", sin retrasar la navegación ni mostrar errores si el aviso falla.

#### Scenario: Abrir una recomendación
- **WHEN** el voluntario pulsa "Ver" en una convocatoria de "Recomendadas para ti"
- **THEN** la aplicación avisa el clic de esa recomendación al backend y abre el detalle de la convocatoria

#### Scenario: El aviso falla
- **WHEN** el backend responde con error al aviso del clic
- **THEN** la aplicación abre el detalle igual y no muestra ningún error

#### Scenario: Abrir desde la búsqueda
- **WHEN** el voluntario abre una convocatoria desde los resultados de búsqueda y no desde "Recomendadas para ti"
- **THEN** la aplicación no avisa ningún clic de recomendación
