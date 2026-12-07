# Tasks

## 1. Contratos y navegación

- [x] 1.1 Acordar y validar con Zod los contratos del change hermano del backend; distinguir cifras, tasas, numeradores, denominadores y cobertura temporal.
- [x] 1.2 Crear rutas protegidas de métricas para gestor y administrador y enlaces en sus menús; verificar que un rol ajeno no pueda abrirlas.
- [x] 1.3 Alinear búsqueda y detalle públicos del frontend con `add-exploracion-publica` para contar visitas anónimas reales.

## 2. Captura

- [ ] 2.1 Generar y expirar el identificador aleatorio de navegador a los 30 días; confirmar vistas solo tras mostrar el detalle con `eventId` estable en reintentos y nuevo en cada apertura/recarga. Pruebas de éxito, carga, error, recarga y ruta anónima.
- [ ] 2.2 Registrar salida al sitio oficial de oportunidades externas sin bloquear navegación. Prueba de fallo del endpoint.
- [ ] 2.3 Pasar la recomendación solo por el recorrido directo; asegurar el clic antes de enviar `source: recommendation`, limpiar el contexto al salir y usar `direct` si falla el clic. Pruebas de navegación desde recomendación y desde búsqueda.

## 3. Paneles

- [x] 3.1 Panel de gestor: rango de fechas, difusión, postulaciones, aceptación, demanda, retiro y embudo de matching, únicamente de su organización.
- [x] 3.2 Panel de administrador: las seis áreas globales, desglose por organización y bloque externo separado.
- [x] 3.3 Estados de carga, error, cero, tasa sin denominador y periodo anterior a `availableFrom`; etiquetas de visitante único estimado y tasas de cohorte actuales.
- [ ] 3.4 Pruebas de componentes con Vitest Browser Mode y MSW para filtros, roles, fórmulas presentadas, cobertura histórica y grupos suprimidos.

## 4. Verificación

- [ ] 4.1 Ejecutar `npm run lint`, `npm run lint:fsd`, `npm test` y `npm run build`.
- [ ] 4.2 Probar el flujo completo con el backend: visitante anónimo → vista, voluntario → recomendación → clic → postulación, gestor/admin → panel.
