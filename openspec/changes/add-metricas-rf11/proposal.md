# Proposal

## Why

RF-11 requiere que gestores y administradores comprendan difusión, postulaciones, aceptación, perfiles demandados, retiro y efectividad del matching. El backend tendrá el contrato hermano en `oportunext-backend/openspec/changes/add-metricas-rf11/`. La interfaz actual solo muestra conteos operativos en listas y fichas, sin reporte por rango ni captura de aperturas de detalle.

## What Changes

- Agregar un panel de métricas para gestores y otro para administradores, con últimos 30 días por defecto, rango de fechas seleccionable y zona `America/Lima`.
- Mostrar las seis áreas de RF-11 con fórmulas y denominadores comprensibles, distinguiendo «Sin datos» de cero y periodos anteriores al inicio de medición.
- Separar convocatorias nativas y oportunidades externas; para las externas mostrar vistas, visitantes únicos estimados y salidas al sitio oficial, sin tasas de postulación interna.
- Confirmar una vista solo después de mostrar correctamente el detalle. Registrar salidas externas sin impedir la navegación si falla la medición.
- Conservar el origen `recommendation` únicamente en el recorrido directo desde la tarjeta recomendada al detalle y a la postulación. Otros recorridos no se atribuyen al matching.

## Capabilities

### New Capabilities

- `panel-metricas`: reportes por rol y rango, con las seis áreas de RF-11.

### Modified Capabilities

- `busqueda-convocatorias`: confirmación de vista, salida externa y continuación directa de recomendación a postulación.

## Impact

- Nuevas páginas/rutas protegidas para gestor y administrador; enlace en los menús de cada rol.
- Cliente API y modelos Zod para el contrato de reportes y eventos. Los números y tasas provienen del backend; el frontend solo selecciona rango y presenta resultados.
- Pruebas de componentes en Vitest Browser Mode con MSW para permisos, estados vacíos, cobertura temporal, métricas nativas/externas y captura sin duplicados.

## Dependencias

- `oportunext-backend/openspec/changes/add-metricas-rf11/`.
- Para contar visitantes anónimos desde la SPA, la ruta pública de búsqueda/detalle del frontend debe estar disponible, coherente con el change `add-exploracion-publica` del backend.
