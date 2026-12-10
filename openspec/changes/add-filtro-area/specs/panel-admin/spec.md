# Delta de especificación: panel de administración

## ADDED Requirements

### Requirement: Revisión del área académica
El panel del administrador SHALL ofrecer la pantalla «Áreas». Lista, paginada, la cola de revisión del backend: las oportunidades externas sin área o con confianza baja, de la menor confianza a la mayor. De cada una muestra el título, la institución, el área sugerida y la confianza, y enlaza a la página oficial. El administrador SHALL poder fijar 1 o 2 áreas, o «Abierta a todas las carreras» sola; al guardar, la oportunidad sale de la cola.

#### Scenario: Corregir un área
- **WHEN** el administrador elige «Ciencias Sociales» para una oportunidad de la cola y guarda
- **THEN** se envía `PUT /admin/opportunities/:id/fields` con `{ "fields": ["social_sciences"] }`, se confirma el cambio y la oportunidad deja de aparecer

#### Scenario: Selección inválida
- **WHEN** el administrador intenta elegir una tercera área, o «Abierta a todas las carreras» junto con otra
- **THEN** la interfaz no lo permite y explica la regla

#### Scenario: Cola vacía
- **WHEN** no hay oportunidades por revisar
- **THEN** la pantalla lo dice
