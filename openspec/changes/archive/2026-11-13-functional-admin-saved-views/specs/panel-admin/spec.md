## ADDED Requirements

### Requirement: Vistas guardadas de convocatorias
El sistema SHALL permitir al administrador nombrar y guardar varias combinaciones de estado, pestaña, búsqueda, departamento y orden. SHALL mostrar las vistas guardadas, permitir aplicarlas y eliminarlas, y conservarlas al volver a abrir el panel en el mismo navegador.

#### Scenario: Guardar y aplicar una vista
- **WHEN** el administrador define criterios, asigna un nombre y guarda la vista
- **THEN** la vista aparece en la lista y al aplicarla restaura todos esos criterios desde la primera página

#### Scenario: Eliminar una vista
- **WHEN** el administrador elimina una vista guardada
- **THEN** deja de aparecer y no se recupera al recargar la página

#### Scenario: Almacenamiento no disponible
- **WHEN** el navegador impide guardar localmente
- **THEN** la aplicación informa el error y no afirma haber guardado la vista
