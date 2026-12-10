# Propuesta: habilidades desde el CV

## Why

Las habilidades pesan 42 % en el puntaje del Matching IA (ADR-018), pero el postulante las escribe a mano y suele dejar varias fuera. Su CV ya las menciona. Esta es la técnica 4 de la propuesta de técnicas de IA del grupo (responsable: Benjamin): extracción de palabras clave y normalización de habilidades con PLN estadístico, sin LLM y sin costo.

## What Changes

- En «Editar mi perfil», junto a Habilidades, el postulante elige su CV en PDF y ve «Te sugerimos estas habilidades». Puede agregar cada una o todas; nada se guarda hasta que pulsa «Guardar cambios».
- Todo corre en el navegador: el archivo no se sube ni sale del equipo.
- Tubería: texto del PDF con `unpdf` (pdf.js) → palabras clave con YAKE → normalización contra el catálogo de habilidades del perfil con coincidencia difusa Jaro-Winkler.
- Evaluación: precisión y recall de las habilidades sugeridas sobre un conjunto de CV etiquetados, medidos en las pruebas.

## Impact

- Solo `pages/perfil` (nuevo segmento `lib/cv-skills` y componente `CvSkillSuggestions`). Sin cambios en el backend ni en la API: las habilidades se guardan con el `PUT /perfil` de siempre, con `source: 'catalog'`.
- Nueva dependencia: `unpdf`, cargada solo cuando el postulante elige un CV.
- El conjunto de evaluación inicial es sintético y está declarado como tal; se reemplaza por los CV del equipo, con su permiso.
