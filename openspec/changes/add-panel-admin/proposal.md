# Proposal

## Why

El administrador necesita una vista única donde gestionar lo que ya existe en la plataforma (organizaciones, convocatorias, usuarios) y revisar denuncias — sección 3.4 de `mvp1-alcance-y-flujos.md` (F14). No es moderación previa: actúa sobre lo ya publicado, nunca antes.

## What Changes

- Sección "Organizaciones": lista con estado y gestores, activar/desactivar, alta de una organización piloto y su gestor.
- Sección "Convocatorias": lista de todas (cualquier estado), dar de baja directamente sin que exista una denuncia.
- Sección "Usuarios": lista de voluntarios y gestores con su estado, activar/desactivar.
- Sección "Denuncias": convocatorias con denuncias pendientes agrupadas, con sus motivos; resolver cada una (desestimar o confirmar baja).

## Capabilities

### New Capabilities
- `panel-admin`: las 4 secciones de gestión del administrador (organizaciones, convocatorias, usuarios, denuncias).

### Modified Capabilities
(ninguna)

## Impact

- **Frontend**: depende de `autenticacion` (rol `administrador`).
- Consume: `identidad` (usuarios), `organizaciones` (alta, listado, activar/desactivar) y `moderacion` (convocatorias, denuncias) en `oportunext-backend`.
