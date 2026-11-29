# Spec Delta

## ADDED Requirements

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
