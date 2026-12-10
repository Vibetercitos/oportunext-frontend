# Delta de especificación: búsqueda de convocatorias

## ADDED Requirements

### Requirement: Filtro por área académica
Descubrir SHALL ofrecer chips «Área» con las 7 áreas que devuelve el backend, con sus nombres amigables, y SHALL permitir elegir varias. La selección SHALL guardarse en la URL (`field`) y enviarse a `GET /opportunities?field=`. Los chips SHALL ocultarse cuando el filtro de tipo sea solo «Voluntariado».

#### Scenario: Becas de salud
- **WHEN** el usuario elige el tipo «Beca» y el área «Ciencias de la Salud»
- **THEN** la consulta pide `type=scholarship&field=medical_sciences`, la URL lo conserva y la lista muestra lo que devuelve el backend

#### Scenario: Solo voluntariados
- **WHEN** el filtro de tipo es solo «Voluntariado»
- **THEN** no se ven los chips de área y no se envía `field`

#### Scenario: Limpiar
- **WHEN** el usuario pulsa «Limpiar»
- **THEN** también se quitan las áreas elegidas

### Requirement: Causas solo para voluntariados
Los chips de causa SHALL mostrarse cuando no hay tipo elegido o cuando la selección incluye «Voluntariado», y SHALL ocultarse si el tipo elegido incluye solo oportunidades académicas. Al ocultarse, las causas elegidas SHALL quitarse del filtro.

#### Scenario: Solo becas
- **WHEN** el usuario elige solo el tipo «Beca»
- **THEN** no se ven las causas de voluntariado y la consulta no envía `category`

### Requirement: Área en la tarjeta y el detalle
La tarjeta y el detalle de una oportunidad externa con área SHALL mostrar sus áreas con el nombre amigable. El detalle SHALL ofrecer, por cada área, un enlace a Descubrir filtrado por esa área y el mismo tipo. Una oportunidad sin área SHALL NOT mostrar nada en ese lugar.

#### Scenario: Máster de salud pública
- **WHEN** el usuario abre una beca con `fields: ["medical_sciences"]`
- **THEN** la ficha muestra «Área: Ciencias de la Salud» y el enlace «Ciencias de la Salud →» lleva a Descubrir con `type=scholarship&field=medical_sciences`

#### Scenario: Sin área
- **WHEN** la oportunidad tiene `fields: []`
- **THEN** no se muestra la fila «Área» ni el bloque de más becas del área
