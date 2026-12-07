# Delta de especificación: búsqueda de convocatorias

## ADDED Requirements

### Requirement: Título de resultados
El título de la búsqueda SHALL contar oportunidades («Hay N oportunidades para ti», o «cerca de ti» con «Cerca de mí»), no «formas de ayudar».

#### Scenario: Catálogo con becas
- **WHEN** la búsqueda devuelve 87 oportunidades
- **THEN** el título dice «Hay 87 oportunidades para ti.»

## MODIFIED Requirements

### Requirement: Filtro por ubicación
El sistema SHALL permitir elegir departamento y, opcionalmente, provincia y distrito. Las convocatorias virtuales SHALL incluirse cuando se elige la modalidad «Virtual»; SHALL NOT existir una casilla aparte «Incluir virtuales».

#### Scenario: Filtrar por departamento
- **WHEN** el estudiante elige un departamento
- **THEN** la aplicación muestra las convocatorias presenciales o híbridas de ese departamento

#### Scenario: Departamento y modalidad virtual
- **WHEN** el estudiante elige Lima y la modalidad «Virtual»
- **THEN** ve las convocatorias virtuales y la consulta pide `includeRemote=true`
