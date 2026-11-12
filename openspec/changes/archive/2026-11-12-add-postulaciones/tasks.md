# Tasks

## 1. Entidad de postulación

- [x] 1.1 `entities/application`: tipos y cliente API en inglés (postular, listar propias, retirar), con título, organización y categoría en la respuesta de listado

## 2. Features (con tests de componente)

- [x] 2.1 `entities/application/ui/ApplyButton`: botón + confirmación en el detalle de convocatoria, con chequeo de perfil completo y pruebas de éxito, perfil incompleto y postulación existente
- [x] 2.2 `pages/my-applications/ui/ApplicationCard`: acción de retirar visible solo en estados permitidos, con pruebas de retiro y estado resuelto

## 3. Página

- [x] 3.1 `pages/my-applications`: conectar el mock de "Mis postulaciones" a la API y enlazar cada tarjeta al detalle de convocatoria; verificar estado y resumen con MSW

## 4. Verificación de extremo a extremo

- [x] 4.1 Test e2e (o de integración con mocks de API): postular desde el detalle → aparece en "Mis postulaciones" como *enviada* (`application-flows.test.tsx`; ejecución local verificada)
- [x] 4.2 Test de integración con MSW: retirar una postulación *en revisión* → pasa a *retirada* y ya no se puede retirar de nuevo

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion`, `perfil-voluntario`, `busqueda-convocatorias` (frontend) y de `postulaciones` (backend) con contrato de API estable.
