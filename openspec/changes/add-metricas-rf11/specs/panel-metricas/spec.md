# Spec Delta

## ADDED Requirements

### Requirement: Panel de métricas del gestor
La interfaz SHALL ofrecer al gestor las áreas de RF-11 salvo perfiles demandados, con un rango de fechas seleccionable en `America/Lima` y últimos 30 días por defecto. El gestor SHALL ver solo su organización y podrá filtrar por una convocatoria propia.

#### Scenario: Gestor abre el panel
- **WHEN** un gestor abre «Métricas»
- **THEN** ve difusión, postulaciones, aceptación, tasa de retiro y embudo de matching de su organización; el panel no muestra perfiles demandados

#### Scenario: Gestor filtra por convocatoria
- **WHEN** un gestor selecciona uno de sus voluntariados
- **THEN** ve las métricas de esa convocatoria

#### Scenario: Voluntario intenta abrir el panel
- **WHEN** un voluntario navega a una ruta de métricas
- **THEN** la interfaz no muestra el panel y el backend tampoco entrega sus datos

### Requirement: Lectura clara de las tasas
La interfaz SHALL mostrar la fórmula de cada tasa, su numerador y denominador, y SHALL distinguir cero de «Sin datos». SHALL explicar que aceptación y retiro usan el estado actual de las postulaciones creadas en el rango.

#### Scenario: Sin postulaciones resueltas
- **WHEN** el reporte devuelve `acceptanceRate = null` porque no hay resueltas
- **THEN** la UI muestra «Sin datos» junto al numerador y denominador, no «0 %»

#### Scenario: Periodo pasado con estado actualizado
- **WHEN** una postulación del periodo cambia luego a aceptada
- **THEN** la UI presenta el nuevo resultado y explica que la tasa mira su estado actual

### Requirement: Cobertura temporal de la medición
La interfaz SHALL informar desde cuándo se miden vistas, visitantes únicos y atribución de postulaciones; SHALL NOT representar periodos anteriores como ceros observados.

#### Scenario: Rango anterior a la captura
- **WHEN** el backend informa que las vistas no se medían en parte del rango
- **THEN** la UI muestra «Aún no se medía» y la fecha de inicio de medición

### Requirement: Visitantes únicos estimados
La interfaz SHALL etiquetar la cantidad de visitantes únicos como estimación por navegador con identificador de 30 días.

#### Scenario: Gestor consulta difusión
- **WHEN** el gestor ve el número de visitantes únicos
- **THEN** puede leer que no es una cuenta exacta de personas

### Requirement: Protección de desgloses pequeños
La interfaz SHALL respetar las celdas suprimidas por el backend y SHALL NOT inferir ni reconstruir un valor oculto a partir de totales visibles.

#### Scenario: Celda suprimida
- **WHEN** un desglose por características de voluntarios contiene una celda suprimida
- **THEN** la UI indica «Dato protegido» sin mostrar su cifra
