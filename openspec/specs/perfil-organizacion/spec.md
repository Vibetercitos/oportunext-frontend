# perfil-organizacion Specification

## Purpose
Permitir que el gestor complete el perfil de su organización y que el voluntario lo vea antes de postular.

## Requirements

### Requirement: Formulario de perfil de organización (gestor)
El sistema SHALL mostrar un formulario donde el gestor guarda descripción, rubro/categoría, ubicación aproximada, redes sociales de su organización. Todos los campos SHALL ser opcionales.

#### Scenario: Guardar el perfil
- **WHEN** el gestor completa cualquier combinación de campos y guarda
- **THEN** la aplicación confirma el guardado y refleja los nuevos datos

#### Scenario: Guardar sin completar nada
- **WHEN** el gestor guarda el formulario vacío
- **THEN** la aplicación lo permite, sin marcar ningún campo como obligatorio

### Requirement: Subida de logo y galería (gestor)
El sistema SHALL permitir subir un logo (reemplazable) y agregar imágenes a una galería, y SHALL rechazar en el cliente un archivo que no sea una imagen soportada antes de enviarlo.

#### Scenario: Subir o reemplazar el logo
- **WHEN** el gestor selecciona una imagen válida como logo
- **THEN** la aplicación la sube y la muestra como logo vigente

#### Scenario: Agregar una imagen a la galería
- **WHEN** el gestor selecciona una imagen válida para la galería
- **THEN** la aplicación la sube y la agrega a la galería

#### Scenario: Archivo no soportado
- **WHEN** el gestor selecciona un archivo que no es una imagen soportada
- **THEN** la aplicación lo rechaza antes de intentar subirlo y explica por qué

### Requirement: Ver el perfil de una organización (voluntario)
El sistema SHALL mostrar el perfil de una organización (nombre, descripción, rubro, ubicación, logo, galería, redes sociales) y la lista de sus convocatorias publicadas, mostrando solo los campos que la organización haya completado.

#### Scenario: Perfil completo
- **WHEN** el voluntario abre el perfil de una organización que completó todos los campos
- **THEN** la aplicación muestra descripción, rubro, ubicación, logo, galería, redes y sus convocatorias publicadas

#### Scenario: Perfil sin completar
- **WHEN** el voluntario abre el perfil de una organización que no completó ningún campo
- **THEN** la aplicación muestra el nombre y la lista de convocatorias publicadas, sin mostrar secciones vacías

### Requirement: Causas de la organización
El sistema SHALL permitir que el gestor elija hasta 3 causas del catálogo único para su organización, SHALL impedir elegir una cuarta mientras haya 3 elegidas, y SHALL mostrar todas las causas en la vista previa y en el perfil público.

#### Scenario: Elegir varias causas
- **WHEN** el gestor elige de 1 a 3 causas y guarda
- **THEN** la aplicación guarda esas causas y las muestra en la vista previa

#### Scenario: Límite de causas
- **WHEN** el gestor ya eligió 3 causas
- **THEN** las demás causas quedan deshabilitadas hasta que quite una

#### Scenario: Rubro con el formato anterior
- **WHEN** el perfil de la organización trae un solo rubro, aunque tenga el código anterior en español
- **THEN** la aplicación lo muestra como su causa
