# Spec Delta

## ADDED Requirements

### Requirement: Ubicación elegida del catálogo
El formulario de perfil SHALL pedir departamento, provincia y distrito como listas encadenadas con el catálogo de ubicaciones del backend, y SHALL guardar los nombres tal como vienen del catálogo.

#### Scenario: Elegir la ubicación
- **WHEN** el voluntario elige un departamento, luego una provincia y luego un distrito, y guarda el perfil
- **THEN** la aplicación guarda los tres nombres tal como vienen del catálogo

#### Scenario: Cambiar el departamento
- **WHEN** el voluntario cambia el departamento ya elegido
- **THEN** la provincia y el distrito se vacían y la lista de provincias muestra las del nuevo departamento

#### Scenario: Ubicación guardada que coincide con el catálogo
- **WHEN** el voluntario abre la edición y su perfil tiene una ubicación que coincide con el catálogo, sin importar mayúsculas ni tildes
- **THEN** las tres listas aparecen con esa ubicación elegida

#### Scenario: Ubicación guardada que no coincide
- **WHEN** el voluntario abre la edición y su perfil tiene una ubicación escrita a mano que no está en el catálogo
- **THEN** las listas aparecen sin elegir y la aplicación muestra lo guardado antes y le pide elegir su distrito de la lista

#### Scenario: El catálogo no carga
- **WHEN** la petición del catálogo de ubicaciones falla
- **THEN** la aplicación avisa que no pudo cargar las ubicaciones y permite guardar el resto del perfil sin cambiar la ubicación guardada
