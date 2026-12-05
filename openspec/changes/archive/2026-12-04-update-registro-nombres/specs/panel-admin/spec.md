# Spec Delta

## MODIFIED Requirements

### Requirement: Alta de organización y gestor
El sistema SHALL mostrar un formulario para que el administrador dé de alta una organización piloto junto con la cuenta de su gestor, con el nombre de la organización y los nombres, apellidos y correo del gestor, y SHALL impedir el envío si falta alguno de esos datos.

#### Scenario: Alta exitosa
- **WHEN** el administrador completa el nombre de la organización y los nombres, apellidos y correo del gestor, y el backend confirma el alta
- **THEN** la aplicación confirma la creación y el gestor queda con el flujo de set password pendiente

#### Scenario: Faltan los nombres del gestor
- **WHEN** el administrador intenta crear la organización sin los nombres o los apellidos del gestor
- **THEN** la aplicación no envía el formulario
