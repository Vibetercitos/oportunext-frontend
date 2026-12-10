# Diseño: filtro por área académica

## Contexto

- **Backend (PR #55, ya en `develop`):**
  - `GET /opportunities?field=a,b` devuelve las que comparten un área o son de «cualquier área»; las sin clasificar no entran en ningún filtro.
  - Cada resumen y detalle trae `fields: OpportunityField[]`, con `[]` si no tiene área. Las nativas siempre traen `[]`.
  - Administrador:
    - `GET /admin/opportunities/field-review?page&pageSize` devuelve `Page<{ id, title, institution, source, officialUrl, fields, confidence, modelVersion, classifiedAt }>`;
    - `PUT /admin/opportunities/:id/fields` recibe `{ fields }` y responde 204. Da 400 `VALIDATION_ERROR` si las áreas no son válidas o la oportunidad es nativa, y 404 si no existe.
- **Códigos** (glosario del backend): `natural_sciences`, `engineering`, `medical_sciences`, `agricultural_sciences`, `social_sciences`, `humanities`, `any_field`.
- **Hoy en Descubrir:** los chips de causa (`category`) están fuera del panel «Afinar», con el `data-onboarding-target="tour-filters"` del tour. El tipo de oportunidad (`type`) está en el panel.

## Decisiones

### D1. Las áreas viven en la entidad `convocatoria`
Las usan la tarjeta (entidad), el detalle, Descubrir y el panel del administrador, que son tres páginas. Por eso van en `entities/convocatoria/model/field.ts`:
- `OPPORTUNITY_FIELDS`;
- el tipo `OpportunityField`;
- `FIELD_LABEL`, con los nombres amigables de la guía v1.1 del backend: «Ingeniería y Tecnología», «Ciencias Naturales», «Ciencias de la Salud», «Agrarias y Alimentos», «Ciencias Sociales», «Artes y Humanidades» y «Abierta a todas las carreras».

Para la UI se agrega un `FieldBadges`. `Opportunity` y `OpportunitySummary` suman `fields`. Si la respuesta no trae `fields`, se toma `[]`.

### D2. Chips «Área» en el panel «Afinar»
- **Ubicación:** debajo de «Tipo de oportunidad», con el mismo componente `Chip` y selección múltiple.
- **Datos:** en la URL van como `field=a,b` y la consulta a la API las envía tal cual.
- **Cuándo se ocultan:** cuando `types` es exactamente `['volunteering']`, porque las nativas no tienen área y el filtro las vaciaría. En ese caso se quita `field` de la consulta.
- **Datos vs. estado:** las áreas de cada oportunidad vienen del backend. Lo elegido es estado del cliente, en la URL.

### D3. Causas solo cuando hay voluntariados
Los chips de causa se muestran si `types` está vacío o incluye `volunteering`. Al elegir solo tipos académicos se ocultan y se limpia `categories`, porque una beca no tiene causa.

El atributo `tour-filters` se mueve a un contenedor que siempre está presente, el de los filtros, para que el tour no apunte a un elemento oculto. El texto del paso pasa a: «Usa las causas, las áreas y los filtros para acotar la lista…».

### D4. Área en la tarjeta y el detalle
- **Tarjeta:** muestra hasta 2 chips de área en las externas con área.
- **Detalle:** agrega la fila «Área» en la ficha, y un bloque lateral «Más becas de esta área» con un enlace por área a `/descubrir?type=<tipo>&field=<área>`.
- **Sin aviso de «¿No corresponde?»:** lo pidió Shamir el 10/12/2026, y no hay un endpoint para reportar.

### D5. Pantalla «Áreas» del administrador
- **Ruta y menú:** ruta nueva `/admin/areas` con `AdminAreasPage`, y entrada «Áreas» en `AdminShell`.
- **Tabla:**
  - título, con enlace a la página oficial;
  - institución;
  - área sugerida, o «Sin área»;
  - confianza en porcentaje, o «Reglas» si es `null`.
- **Corrección:** cada fila tiene un editor con los 7 chips. Se pueden elegir como máximo 2, y «Abierta a todas las carreras» va sola. Al elegirla se limpian las demás; al elegir otra área se quita ella.
- **Guardado:** «Guardar» hace el `PUT` y, si sale bien, la fila sale de la lista con un aviso. Se usa la paginación existente (`AdminPagination`) y el skeleton.

### D6. Pruebas
Pruebas de componentes con Vitest Browser Mode y MSW (ADR-013), en los archivos de prueba existentes de cada página:
- chips de área y su consulta;
- ocultar causas y áreas;
- tarjeta y detalle con y sin área;
- pantalla de áreas: listar, corregir, impedir una tercera área y cola vacía.

## Riesgos

- **Dependencia del backend.** Si el backend no está desplegado, `fields` no viene. Se toma `[]`, así que no se rompe nada: solo no se ven las áreas.
- **El tour.** Si el paso apunta a un elemento oculto, no se muestra bien. D3 mueve el ancla a un contenedor que siempre existe.
