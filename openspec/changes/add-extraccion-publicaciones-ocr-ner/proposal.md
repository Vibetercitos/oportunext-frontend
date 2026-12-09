## Por qué

Los gestores transcriben a mano convocatorias que ya anunciaron en afiches y redes sociales. Sugerir datos a partir de esas publicaciones reduce la carga sin delegar la publicación a un modelo.

## Qué cambia

- En «Nueva convocatoria», el gestor puede cargar un afiche o pegar texto y revisar datos sugeridos antes de aplicarlos.
- La extracción corre en el navegador; no requiere una API de pago ni un conector de redes sociales.
- Se mide el OCR por CER y la extracción por F1 de cada campo sobre ejemplos públicos anotados.

## Capacidades

### Capacidades nuevas

Ninguna.

### Capacidades modificadas

- `gestion-convocatorias`: asistencia para completar una convocatoria nueva a partir de una publicación.

## Impacto

Frontend: formulario de alta, dependencias de OCR y NER cargadas bajo demanda, y evaluación reproducible. Sin cambios de API, almacenamiento ni repositorio backend.
