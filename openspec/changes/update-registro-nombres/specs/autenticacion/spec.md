# Spec Delta

## MODIFIED Requirements

### Requirement: Registro de voluntario
El sistema SHALL mostrar un formulario de registro con nombres, apellidos, correo, contraseña y el texto del consentimiento de tratamiento de datos con su versión, SHALL impedir el envío si falta algún dato, si los nombres o apellidos tienen menos de 2 o más de 80 caracteres, si la contraseña no cumple la política o si no se acepta el consentimiento, y SHALL llevar a la persona al login tras un registro exitoso.

#### Scenario: Registro exitoso
- **WHEN** la persona completa nombres, apellidos, correo y contraseña válidos, acepta el consentimiento y el backend confirma la creación de la cuenta
- **THEN** la aplicación la lleva al login con un mensaje de confirmación, sin iniciar sesión

#### Scenario: Nombres incompletos
- **WHEN** la persona deja vacíos los nombres o los apellidos, o escribe menos de 2 caracteres
- **THEN** la aplicación indica el requisito en el campo y no envía el formulario

#### Scenario: Correo ya registrado
- **WHEN** el backend rechaza el registro porque el correo ya existe
- **THEN** la aplicación muestra un mensaje de error genérico, sin confirmar que el correo pertenece a otra cuenta

#### Scenario: Contraseña que no cumple la política
- **WHEN** la persona escribe una contraseña de menos de 10 caracteres o de más de 72 bytes
- **THEN** la aplicación indica el requisito y no permite enviar el formulario

#### Scenario: Texto del consentimiento desactualizado
- **WHEN** el backend rechaza el registro porque la versión del consentimiento ya no es la vigente
- **THEN** la aplicación indica que el texto del consentimiento cambió y pide recargar la página para leer la versión actual

## ADDED Requirements

### Requirement: Completar el nombre de la cuenta
El sistema SHALL pedir nombres y apellidos, antes de mostrar cualquier pantalla protegida, a una persona cuya sesión indica que a su cuenta le falta el nombre, y SHALL seguir a la pantalla pedida cuando el backend confirma el cambio.

#### Scenario: Cuenta sin nombre
- **WHEN** una persona con una cuenta sin nombre inicia sesión o recarga una pantalla protegida
- **THEN** la aplicación muestra el formulario para completar nombres y apellidos en lugar de la pantalla

#### Scenario: Nombre completado
- **WHEN** la persona envía nombres y apellidos válidos y el backend los guarda
- **THEN** la aplicación muestra la pantalla que había pedido

#### Scenario: Backend sin nombres en la sesión
- **WHEN** la sesión no trae la indicación de que falta el nombre
- **THEN** la aplicación muestra las pantallas protegidas como siempre
