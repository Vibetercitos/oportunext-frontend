## ADDED Requirements

### Requirement: Skeletons durante la carga administrativa
El sistema SHALL mostrar skeletons animados que respeten la distribución de las vistas de organizaciones, usuarios, convocatorias y denuncias mientras sus datos estén cargando. SHALL ofrecer una versión estática cuando el usuario prefiera movimiento reducido y SHALL retirar los skeletons al llegar datos, un estado vacío o un error.

#### Scenario: Lista y detalle pendientes
- **WHEN** el administrador abre una vista y aún no llegan la lista o su detalle
- **THEN** la interfaz muestra placeholders con la forma de sus filas, tabla o tarjetas

#### Scenario: Carga terminada
- **WHEN** la API devuelve datos, una lista vacía o un error
- **THEN** desaparecen los placeholders y se muestra el estado correspondiente
