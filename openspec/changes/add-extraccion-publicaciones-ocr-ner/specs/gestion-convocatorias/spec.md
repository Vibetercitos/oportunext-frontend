## ADDED Requirements

### Requirement: Sugerir datos desde una publicación
En «Nueva convocatoria», el sistema SHALL permitir cargar un afiche JPG, PNG o WebP de hasta 5 MB, o pegar texto de una publicación. SHALL procesar la entrada en el navegador, sin enviarla a un servidor ni adjuntar el afiche a la convocatoria, y mostrar los datos identificados para revisión.

#### Scenario: Texto pegado
- **WHEN** el gestor analiza una publicación pegada
- **THEN** el sistema muestra los datos que pudo identificar entre fecha de inicio, fecha de cierre, lugar, cupos, horario y requisitos

#### Scenario: Afiche válido
- **WHEN** el gestor analiza un afiche válido
- **THEN** el sistema reconoce el texto del afiche y muestra las sugerencias obtenidas

#### Scenario: Entrada inválida, sin resultados o error de procesamiento
- **WHEN** la entrada es inválida, no hay datos interpretables o falla el análisis
- **THEN** el sistema informa lo ocurrido y permite seguir completando el formulario manualmente

### Requirement: Confirmar sugerencias antes de aplicarlas
El sistema SHALL aplicar sugerencias solo al confirmar, únicamente en campos vacíos y editables. SHALL dejar sin completar los datos ambiguos y no deberá guardar ni publicar como parte de la importación.

#### Scenario: Aplicar al formulario
- **WHEN** el gestor confirma las sugerencias tras revisar los resultados
- **THEN** el sistema completa los campos vacíos correspondientes y conserva lo ya escrito

#### Scenario: Revisar un lugar sugerido
- **WHEN** el sistema identifica un lugar
- **THEN** lo muestra para revisión; el distrito y el marcador siguen requiriendo el flujo manual existente
