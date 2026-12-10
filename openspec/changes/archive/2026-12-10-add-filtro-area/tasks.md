# Tareas

## 1. Entidad

- [x] 1.1 `entities/convocatoria/model/field.ts`: `OPPORTUNITY_FIELDS`, `OpportunityField` y `FIELD_LABEL` con los nombres amigables. `fields` en `Opportunity` y `OpportunitySummary`, con `[]` si la respuesta no lo trae. Exportarlos en el `index.ts` del slice. Datos: vienen del backend.
- [x] 1.2 `FieldBadges` en la entidad, y su uso en `OpportunityCard` para las externas con área.

## 2. Descubrir

- [x] 2.1 `fields` en `SearchFilters`, `filtersFrom`, `paramsFrom` y `apiQueryFrom` (`field`), sin enviarlo si `types` es solo `volunteering`. «Limpiar» también lo borra. Datos: estado del cliente en la URL.
- [x] 2.2 Chips «Área» en `SearchFiltersPanel`, debajo de «Tipo de oportunidad», ocultos si el tipo es solo voluntariado.
- [x] 2.3 Causas visibles solo si `types` está vacío o incluye `volunteering`; al ocultarse se limpia `categories`. Mover `data-onboarding-target="tour-filters"` a un contenedor siempre visible y actualizar el texto del paso en `tour-steps.ts`.

## 3. Detalle

- [x] 3.1 Fila «Área» en la ficha del detalle y bloque «Más becas de esta área», con enlaces a `/descubrir?type=&field=`. Sin fila ni bloque si `fields` está vacío. Sin aviso de «¿No corresponde?».

## 4. Administración

- [x] 4.1 `admin-api.ts`: `fieldReviewQueue(page)` y `setOpportunityFields(id, fields)`.
- [x] 4.2 `AdminAreasPage` en `/admin/areas`, con entrada «Áreas» en `AdminShell`: tabla, editor de chips con las reglas (máximo 2, `any_field` sola), «Guardar», aviso, paginación, skeleton y estado vacío.

## 5. Pruebas

- [x] 5.1 Pruebas de componentes (Vitest Browser Mode + MSW):
  - `BuscarConvocatoriasPage.test.tsx`: área en la URL y en la consulta, áreas ocultas solo con voluntariado, causas ocultas con solo becas, «Limpiar».
  - `ConvocatoriaDetallePage.test.tsx`: fila «Área» y enlaces; sin área, nada.
  - `admin-panel.test.tsx`: listar la cola, corregir con `PUT` y que la fila salga, impedir una tercera área y `any_field` con otra, cola vacía.
  - Tarjeta con chips de área.
- [x] 5.2 `npm run lint`, `npm run typecheck` (o `tsc`) y `npm test` en verde.

## 6. Verificación integrada

- [x] 6.1 En Railway `development`, después de fusionar:
  - Descubrir con «Beca» + «Ciencias de la Salud» muestra becas de salud;
  - el detalle muestra el área;
  - el administrador ve la cola y corrige un área.
  - Se verifica con las comprobaciones anotadas en el PR.
  - Hecho el 10/12/2026 en `development` y en producción (oxtunity.com):
    - «Beca» + «Ciencias de la Salud» devolvió 80;
    - el detalle mostró el área y «Más becas de esta área»;
    - un administrador usó «Revisión de áreas» y un gestor fue redirigido.
