## ADDED Requirements

### Requirement: Paginación del registro de auditoría
El sistema SHALL mostrar el registro de auditoría del usuario en páginas, con rango y total reales. SHALL permitir avanzar y retroceder sin acumular eventos de otras páginas.

#### Scenario: Navegar entre páginas
- **WHEN** hay más eventos que el tamaño de página y el administrador avanza
- **THEN** la aplicación solicita la página siguiente a la API y reemplaza las filas anteriores

#### Scenario: Cambiar de usuario
- **WHEN** el administrador selecciona otro usuario
- **THEN** el registro comienza en la primera página de ese usuario
