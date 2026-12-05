# Delta de especificación: búsqueda de convocatorias

## ADDED Requirements

### Requirement: Calendario de cierres
Descubrir SHALL ofrecer una vista de calendario que muestre, para un mes, las oportunidades visibles que cierran en él, en una grilla de días y una agenda ordenada por fecha. SHALL permitir pasar al mes anterior o siguiente y guardar el mes en la URL. SHALL aplicar los mismos filtros que la lista y, al entrar sin tipo elegido, empezar con «Beca». Las oportunidades sin fecha de cierre SHALL NOT aparecer en el calendario.

#### Scenario: Becas de enero
- **WHEN** el usuario abre el calendario de enero de 2027 con «Beca»
- **THEN** ve las becas que cierran en enero, la más próxima primero, y la consulta a la API pide `deadlineFrom=2027-01-01` y `deadlineTo=2027-01-31`

#### Scenario: Mes sin cierres
- **WHEN** ninguna oportunidad filtrada cierra en el mes
- **THEN** lo dice y sugiere probar otro mes o la vista de lista

### Requirement: Cierres estimados
Cuando la API indique que un cierre es estimado (`deadlineEstimated`), el calendario y el detalle SHALL mostrarlo como «Cierre estimado» y SHALL explicar que repite la fecha del ciclo anterior de la fuente.

#### Scenario: Beca del DAAD con cierre estimado
- **WHEN** el calendario de setiembre de 2027 incluye una beca con cierre estimado
- **THEN** la agenda la marca con «Cierre estimado» y explica qué significa

### Requirement: Detalle externo sin cupos
El detalle de una oportunidad externa SHALL NOT mostrar cupos.

#### Scenario: Beca externa
- **WHEN** se abre el detalle de una beca del PRONABEC
- **THEN** no aparece «Cupos por confirmar» ni un número de cupos
