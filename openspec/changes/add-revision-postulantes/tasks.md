# Tasks

> Ubicación (pages first, ADR-006): `ApplicantProfile` y `StatusActions` viven en `pages/gestor-postulantes/ui/` en lugar de `features/*`, porque solo los usa esa página (regla `fsd/insignificant-slice` de Steiger). Se extraen a `features/` si otra página los necesita.

## 1. Features (con tests de componente)

- [x] 1.1 `features/review-applicant`: muestra perfil y solicita `GET /applications/:id/cv-url` al abrir un CV; prueba con y sin CV
- [x] 1.2 `features/change-application-status`: acciones para *en revisión*, *aceptada* y *rechazada*, verificadas en flujo de integración

## 2. Página

- [x] 2.1 `pages/gestor-postulantes`: lista de postulantes con acceso a revisar y cambiar estado de cada uno

## 3. Verificación de extremo a extremo

- [x] 3.1 Test de integración con MSW: abrir una convocatoria propia → ver postulantes → cambiar el estado de uno → se refleja en la lista; pasó localmente en `npm test`

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion`, `gestion-convocatorias` (frontend) y de `postulaciones` (backend) con contrato de API estable.
