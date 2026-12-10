# Delta de especificación: perfil del voluntario

## ADDED Requirements

### Requirement: Habilidades sugeridas desde el CV
En el formulario de perfil, el sistema SHALL permitir elegir un CV en PDF para sugerir habilidades del catálogo que aparezcan en él. El procesamiento SHALL ocurrir en el navegador y el archivo SHALL NOT enviarse al backend. Las sugerencias SHALL NOT incluir habilidades que el perfil ya tiene, y SHALL NOT guardarse hasta que el postulante guarde el perfil.

#### Scenario: CV con habilidades reconocibles
- **WHEN** el postulante elige un CV en PDF que menciona, por ejemplo, Python y clases de reforzamiento
- **THEN** ve «Te sugerimos estas habilidades» con «Programación» y «Enseñanza», cada una con el texto del CV que la respalda, y puede agregarlas a sus habilidades

#### Scenario: PDF sin texto
- **WHEN** el CV elegido no tiene texto extraíble (por ejemplo, una imagen escaneada)
- **THEN** la aplicación explica que no pudo leer texto y que puede agregar sus habilidades a mano

#### Scenario: Archivo que no es PDF
- **WHEN** el postulante elige un archivo que no es PDF
- **THEN** la aplicación lo rechaza sin procesarlo y explica por qué
