# Spec Delta

## ADDED Requirements

### Requirement: Explorar sin sesión
La SPA SHALL permitir a un visitante sin sesión ver la landing, buscar convocatorias y abrir su detalle. Las acciones que requieren cuenta SHALL llevar al registro o al login y volver a la convocatoria después.

#### Scenario: Enlace compartido
- **WHEN** un visitante sin sesión abre `/opportunities/:id`
- **THEN** ve el detalle y el botón «Crea tu cuenta para postular», en lugar de ser enviado al login

#### Scenario: Volver después de crear la cuenta
- **WHEN** el visitante crea su cuenta desde el detalle e inicia sesión
- **THEN** vuelve al detalle de esa convocatoria

#### Scenario: Inicio del visitante
- **WHEN** un visitante sin sesión abre `/`
- **THEN** ve la landing de oXtunity con convocatorias abiertas, en lugar del login

### Requirement: Vista previa al compartir
`index.html` SHALL incluir etiquetas Open Graph y Twitter con título, descripción e imagen absoluta de 1200×630, para que LinkedIn muestre la tarjeta del enlace.

#### Scenario: Compartir en LinkedIn
- **WHEN** alguien pega la URL del sitio en LinkedIn
- **THEN** la vista previa muestra el título «oXtunity · Multiplica lo que puedes lograr», la descripción y la imagen de la marca
