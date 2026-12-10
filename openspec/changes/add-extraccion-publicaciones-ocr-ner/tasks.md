## 1. Extracción local

- [x] 1.1 Implementar OCR en español y NER multilingüe bajo demanda en el navegador. Verificar con un afiche de prueba y un texto con una ubicación conocida usando los modelos reales.
- [x] 1.2 Extraer cupos, fechas explícitas, horario y requisitos con reglas sencillas. Verificar con pruebas unitarias para campos ausentes, ambiguos, válidos y fuera de límites.

## 2. Formulario del gestor

- [x] 2.1 Añadir el panel de importación en el alta. Mantener el afiche, el texto y las sugerencias en estado local; al confirmar, rellenar solo campos vacíos. Mantener los endpoints existentes solo para las acciones explícitas de guardar o publicar.
- [x] 2.2 Añadir pruebas de componentes en Vitest Browser Mode para análisis, confirmación, conservación de campos existentes y recuperación tras errores. Verificar con MSW que importar no crea ni publica una convocatoria.

## 3. Evaluación

- [ ] 3.1 Anotar y evaluar entre 30 y 50 publicaciones y afiches públicos. Documentar el procedimiento reproducible y reportar CER, F1 por campo y tiempos en frío y en caliente. Identificar por separado cualquier prueba sintética.
- [x] 3.2 Verificar que pasen el build, el lint y las pruebas del proyecto y que la carga de modelos no se inicie al abrir el formulario.
