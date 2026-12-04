# Delta de especificación: búsqueda de convocatorias

## ADDED Requirements

### Requirement: Oportunidades externas en la búsqueda y el detalle
La SPA SHALL mostrar en tarjetas y detalle el tipo de oportunidad y, para las externas, la institución en lugar de la organización. El detalle de una oportunidad externa SHALL enlazar a la convocatoria oficial en una pestaña nueva y SHALL NOT ofrecer postular ni crear cuenta para postular en oXtunity.

#### Scenario: Ver una beca externa
- **WHEN** un visitante abre el detalle de una beca del DAAD
- **THEN** ve su resumen, cierre, destino, financiamiento y nivel, y el botón «Postular en el sitio oficial» con el enlace oficial

### Requirement: Filtrar por tipo de oportunidad
La búsqueda SHALL permitir filtrar por uno o varios tipos (voluntariado, beca, investigación, prácticas, curso de verano), guardarlos en la URL y enviarlos a la API como `type`.

#### Scenario: Solo becas
- **WHEN** el usuario marca «Beca»
- **THEN** la URL y la consulta a la API incluyen `type=scholarship` y la lista muestra solo becas
