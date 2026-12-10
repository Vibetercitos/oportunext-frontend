## Contexto

`GestorConvocatoriaNuevaPage` ya integra `OpportunityForm`. El formulario controla sus valores con React Hook Form y usa los endpoints existentes para guardar y publicar. La ubicación usa el catálogo distrital y la acción manual «Ubicar».

## Objetivos y exclusiones

Mantener una sola ruta opcional de importación, sin nuevo servicio, persistencia de entradas, categorización, extracción de habilidades ni integración con redes sociales. El gestor conserva el control sobre el formulario.

## Decisiones

- Un panel de importación en la página de alta; el formulario recibe las sugerencias confirmadas y rellena únicamente sus campos vacíos. El afiche de origen no pasa al flujo de imágenes de la convocatoria.
- Usar Tesseract.js en español para afiches y Transformers.js con un modelo NER multilingüe compatible con ONNX para lugares. Cargar recursos al analizar, no al abrir el formulario; un error de carga no bloquea la creación manual. No usar un servidor de inferencia ni llamar a una API externa con el contenido.
- Usar funciones TypeScript para cupos, fechas explícitas con año, horario y requisitos. No inferir el significado de fechas sin contexto ni resolver conflictos arbitrariamente. Mostrar el lugar como referencia sin deducir dirección exacta, distrito ni coordenadas.
- Evaluar con transcripción y anotación de referencia: CER sobre afiches y precisión, recall y F1 por campo, con criterios explícitos de normalización. Registrar duración en frío y en caliente y distinguir los datos públicos reales de cualquier fixture sintético para pruebas.

## Riesgos y compromisos

- Modelos pesados en móvil → carga bajo demanda y estado visible durante el análisis.
- OCR irregular o múltiples lugares y fechas → mostrar solo sugerencias con evidencia suficiente y mantener la edición manual.
- Contenido público con datos personales o derechos de autor → documentar la fuente y no redistribuir material ni datos personales sin permiso.

## Despliegue y reversión

Usar el despliegue frontend habitual. Para revertir, retirar el cambio de frontend; no hay migraciones ni datos que revertir.
