# Delta de especificación: base de la interfaz

## ADDED Requirements

### Requirement: Misión de oXtunity en la landing
La landing SHALL tener una sección «Nuestra misión», con el ancla `#mision` enlazada desde el encabezado. La sección SHALL explicar el propósito de oXtunity, de dónde vienen las oportunidades (fuentes oficiales) y qué es un cierre estimado. SHALL usar solo los colores existentes de la marca.

#### Scenario: Visitante lee la misión
- **WHEN** un visitante abre la página de inicio y pulsa «Nuestra misión»
- **THEN** llega a la sección que empieza con «Que ningún estudiante pierda una oportunidad por no enterarse a tiempo.»

### Requirement: Favicon troquelado
El favicon SHALL ser el símbolo de la marca como sticker: la «×» azafrán con chispas, contorno blanco y sombra suave, sin fondo. SHALL servirse con un nombre de archivo nuevo cada vez que cambie su diseño, para que el navegador no muestre una versión guardada.

#### Scenario: Pestaña del navegador
- **WHEN** se abre oXtunity en una pestaña clara u oscura
- **THEN** la pestaña muestra la «×» troquelada de la marca
