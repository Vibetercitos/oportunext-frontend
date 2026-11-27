# Spec Delta

## ADDED Requirements

### Requirement: Clic en una recomendación
La aplicación SHALL avisar al backend cuando el voluntario abre una convocatoria desde "Recomendadas para ti", sin retrasar la navegación ni mostrar errores si el aviso falla.

#### Scenario: Abrir una recomendación
- **WHEN** el voluntario pulsa "Ver" en una convocatoria de "Recomendadas para ti"
- **THEN** la aplicación avisa el clic de esa recomendación al backend y abre el detalle de la convocatoria

#### Scenario: El aviso falla
- **WHEN** el backend responde con error al aviso del clic
- **THEN** la aplicación abre el detalle igual y no muestra ningún error

#### Scenario: Abrir desde la búsqueda
- **WHEN** el voluntario abre una convocatoria desde los resultados de búsqueda y no desde "Recomendadas para ti"
- **THEN** la aplicación no avisa ningún clic de recomendación
