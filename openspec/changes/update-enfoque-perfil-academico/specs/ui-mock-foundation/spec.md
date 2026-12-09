# Delta de especificación: base de la interfaz

## ADDED Requirements

### Requirement: Mensaje centrado en el perfil académico
Los textos públicos SHALL presentar a oXtunity como el lugar donde los estudiantes encuentran oportunidades para mejorar su perfil académico (becas, investigación, prácticas, escuelas de verano, intercambios y voluntariados), sin reducirlo a causas o voluntariados. El rol voluntario SHALL mostrarse como «Postulante».

#### Scenario: Landing
- **WHEN** un visitante abre la página de inicio
- **THEN** lee que oXtunity reúne becas, investigación, prácticas y más para potenciar su perfil académico

#### Scenario: Registro
- **WHEN** un visitante abre el registro
- **THEN** el título dice «Únete como postulante»

### Requirement: Cabecera de una oportunidad sin imagen
Una oportunidad sin imagen principal SHALL mostrar, en su tarjeta y en su detalle, una cabecera ilustrada con los arcos de la marca: con el color de su causa si la tiene, o con el de su tipo de oportunidad si no, y el nombre del tipo. SHALL usar solo los colores existentes de la marca.

#### Scenario: Beca del DAAD
- **WHEN** se lista una beca externa sin imagen ni causa
- **THEN** su tarjeta muestra una cabecera de color con «Beca», no un bloque gris
