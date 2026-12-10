# Evaluación de extracción de publicaciones (técnica 5)

## Corpus para el examen — pendiente

Seleccionar 30–50 publicaciones públicas reales, incluyendo afiches y texto, de varias organizaciones y con campos ausentes o ambiguos. Registrar la URL, fecha de consulta y modalidad de cada muestra. No publicar copias de afiches ni datos personales sin autorización. Anotar los resultados esperados antes de ejecutar el extractor y no modificar las etiquetas según lo que prediga.

Por muestra, anotar el texto de entrada (transcripción manual si es afiche) y los campos `startDate`, `endDate`, `place`, `slots`, `schedule` y `requirements`. Usar `AAAA-MM-DD` para las fechas, entero para los cupos y ausencia de valor cuando el dato no esté explícito o sea ambiguo. Anotar el lugar de la actividad, no la sede del organizador ni localidades de otros eventos.

## Cómo medir

1. Ejecutar `npm run build` y probar el build en un navegador. Procesar el texto original o el afiche desde «Nueva convocatoria», sin corregir la entrada ni las sugerencias. Registrar las sugerencias antes de aplicarlas. Para CER, recoger el retorno de `recognizePoster` con el depurador en `src/pages/gestor-convocatoria-nueva/model/publication-models.ts`.
2. Para **CER**, comparar la transcripción esperada con el texto OCR a nivel de caracteres tras normalizar Unicode a NFC, compactar espacios y recortar extremos. Mantener acentos, mayúsculas y puntuación. Dividir la suma de distancias de Levenshtein entre la suma de caracteres de referencia en los afiches.
3. Para **F1 por campo**, comparar tras aplicar la misma normalización básica; ignorar mayúsculas en los campos de texto. Un acierto exacto cuenta como TP; una predicción sin referencia es FP; una omisión es FN; una predicción incorrecta ante una referencia cuenta como FP y FN. Reportar precisión, recall, F1 (`2TP / (2TP + FP + FN)`) y el número de casos con valor de referencia para cada campo. Reportar `N/A` si el denominador de F1 es cero.
4. Para rendimiento, medir desde «Analizar publicación» hasta el resultado. Separar texto y afiche, y registrar navegador, dispositivo y red. Medir en frío con caché de recursos vacía y en caliente tras un análisis en esa pestaña. Reportar mediana y p95, indicando cuántas ejecuciones se hicieron.

Las pruebas unitarias y de interfaz usan ejemplos sintéticos. No sustituyen el corpus real ni respaldan cifras de precisión para el examen.

## Prueba de integración con modelos reales

Chromium 153, build de producción servido con `npm run preview`. Un afiche WebP **sintético** decía «Voluntariado en Arequipa» y «Cupos: 17». Tesseract devolvió ambas líneas sin cambios (CER 0 en este único ejemplo). El modelo NER identificó «Arequipa» como lugar.

Tiempos observados en una ejecución de escritorio con caché vacía: OCR **1,10 s**, primera inferencia NER incluida la descarga **15,19 s**, segunda inferencia NER en la misma pestaña **31 ms**. Son tiempos de una prueba individual, no estimaciones para móviles ni para el corpus real.

## Prueba exploratoria con dos afiches municipales

| Afiche | Sugerencias sin editar | Limitaciones observadas |
| --- | --- | --- |
| Puente Piedra | 8:00 a. m., DNI físico y dos fotos tamaño carnet. | El OCR omitió los días y la sede. Al añadirlos al texto detectado y volver a analizar, el formulario recibió las fechas del 17 y el 28 de agosto de 2026; «Palacio de la Cultura - Piso 1» se mostró como referencia. |
| Magdalena del Mar | Periodo del 3/11/2025 al 30/04/2026, horario de lunes a viernes y parte de los requisitos. | Hubo errores de transcripción en requisitos y no se sugirió una sede. El plazo de entrega de documentos no se confundió con el periodo. |

Estos afiches se usaron para ajustar el extractor; no son un conjunto de evaluación independiente. Al medir resultados automáticos, no mezclar las sugerencias previas a la edición con las obtenidas tras corregir el texto detectado.
