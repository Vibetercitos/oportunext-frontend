# Spec Delta

## ADDED Requirements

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
