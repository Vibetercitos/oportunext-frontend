# Tasks

## 1. Features (con tests de componente)

- [ ] 1.1 `features/revisar-postulante`: muestra perfil y CV (visor embebido + enlace de descarga), y verificar con test de componente "ver postulantes"
- [ ] 1.2 `features/cambiar-estado-postulacion`: acción de cambiar a *en revisión*, *aceptada* o *rechazada*, y verificar con test de componente "cambiar estado"

## 2. Página

- [ ] 2.1 `pages/postulantes-de-convocatoria`: lista de postulantes con acceso a revisar y cambiar estado de cada uno

## 3. Verificación de extremo a extremo

- [ ] 3.1 Test e2e (o de integración con mocks de API): abrir una convocatoria propia → ver postulantes → cambiar el estado de uno → se refleja en la lista, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion`, `gestion-convocatorias` (frontend) y de `postulaciones` (backend) con contrato de API estable.
