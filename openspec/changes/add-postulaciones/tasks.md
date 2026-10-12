# Tasks

## 1. Entidad de postulación

- [ ] 1.1 `entities/postulacion`: tipos y cliente API (postular, listar propias, retirar), y verificar con test unitario el mapeo de la respuesta al modelo del cliente

## 2. Features (con tests de componente)

- [ ] 2.1 `features/postular`: botón + confirmación en el detalle de convocatoria, con el chequeo de perfil completo antes de habilitar, y verificar con tests de componente "postulación exitosa", "perfil incompleto", "ya postuló a esta convocatoria"
- [ ] 2.2 `features/retirar-postulacion`: acción de retirar, visible solo en los estados permitidos, y verificar con tests de componente "retiro exitoso" y "postulación ya resuelta"

## 3. Página

- [ ] 3.1 `pages/mis-postulaciones`: lista con estado de cada postulación, y verificar con test de componente "ver mis postulaciones"

## 4. Verificación de extremo a extremo

- [ ] 4.1 Test e2e (o de integración con mocks de API): postular desde el detalle → aparece en "Mis postulaciones" como *enviada*, y verificar que pasa en CI
- [ ] 4.2 Test e2e: retirar una postulación *en revisión* → pasa a *retirada* y ya no se puede retirar de nuevo, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion`, `perfil-voluntario`, `busqueda-convocatorias` (frontend) y de `postulaciones` (backend) con contrato de API estable.
