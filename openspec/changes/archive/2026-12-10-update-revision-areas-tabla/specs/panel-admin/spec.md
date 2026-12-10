# Delta de especificación: panel de administración

## ADDED Requirements

### Requirement: Revisión de áreas en tabla
La revisión de áreas SHALL mostrar la cola como una tabla con el estilo de «Convocatorias»: una fila por convocatoria, con su fuente, la sugerencia del modelo, la confianza y el área correcta, y la acción «Guardar». El ítem «Áreas» del menú SHALL mostrar el número de pendientes.

#### Scenario: Ver la tabla
- **WHEN** el administrador abre «Áreas» con dos convocatorias en la cola
- **THEN** ve una fila por convocatoria con su título (que enlaza a la página oficial), su fuente, la sugerencia, la confianza (barra y número, o «Reglas» si no hay) y el desplegable del área correcta
- **AND** el encabezado dice «2 pendientes» y muestra la versión del modelo, y una línea avisa que lo guardado queda fijo

#### Scenario: Dos áreas
- **WHEN** el administrador elige «Ciencias de la Salud», pulsa «+ 2.ª área», elige «Ciencias Sociales» y guarda
- **THEN** se envía `{ "fields": ["medical_sciences", "social_sciences"] }` y la fila sale de la tabla

#### Scenario: Abierta a todas sola
- **WHEN** el área correcta elegida es «Abierta a todas las carreras»
- **THEN** no se ofrece una segunda área, y la segunda nunca ofrece la primera ni «Abierta a todas»
