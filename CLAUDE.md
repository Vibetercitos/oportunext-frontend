# CLAUDE.md

Instrucciones de proyecto para cualquier asistente de IA (Claude Code u otro) que trabaje en este repo. Léelo antes de escribir o modificar código.

## Qué es este proyecto

SPA frontend de **OportuNext**, plataforma que centraliza convocatorias de voluntariado (búsqueda por área, modalidad, horario y ubicación, postulación, seguimiento) para el curso *Taller de Aplicaciones Sociales* (UNMSM, Grupo 4).

El contexto de producto completo — hipótesis, alcance del MVP, flujos, criterios de aceptación, ADRs y diagramas C4 — vive en el repo hermano [`oportunext-arquitectura`](https://github.com/Vibetercitos/oportunext-arquitectura) (`docs/mvp.md`, `docs/mvp1-alcance-y-flujos.md`, `plataforma-voluntariados.dsl`). Este repo es solo la SPA; no dupliques esa documentación acá, enlázala.

Consume la API de [`oportunext-backend`](https://github.com/Vibetercitos/oportunext-backend) (NestJS hexagonal).

## Stack

- React + Vite + TypeScript.
- Oxlint para lint.

## Roles y pantallas (MVP 1)

- **Voluntario**: registro/login, perfil, búsqueda (lista y mapa), detalle de convocatoria, mis postulaciones, denunciar convocatoria.
- **Gestor** (solo organizaciones piloto): publicar convocatoria con ubicación geocodificada, revisar postulantes.
- **Administrador**: revisar denuncias, dar de alta organizaciones piloto.

Fuera del MVP 1: Matching IA, ingesta automática de convocatorias, métricas para el administrador.

## Especificaciones: OpenSpec (obligatorio antes de implementar)

Este repo usa [OpenSpec](https://github.com/Fission-AI/OpenSpec) para spec-driven development. **Toda funcionalidad nueva o cambio de comportamiento debe tener su spec en `openspec/` antes de escribir código de implementación.**

- `openspec/specs/` — fuente de verdad: comportamiento actual del sistema, por dominio.
- `openspec/changes/<nombre-del-cambio>/` — propuestas en curso: `proposal.md` (qué y por qué), `design.md` (cómo), `specs/` (delta: `## ADDED/MODIFIED/REMOVED Requirements`), `tasks.md` (checklist de implementación).
- Comandos disponibles como slash commands de Claude Code: `/opsx:propose`, `/opsx:explore`, `/opsx:update`, `/opsx:apply`, `/opsx:archive`, `/opsx:sync`. Equivalentes genéricos en `.agents/skills/` para otros asistentes.
- Flujo: **propose → review/validate → apply → archive**. No se implementa código de producción sin que exista primero el proposal + spec aprobados.
- Escribe los artefactos (`proposal.md`, `spec.md`, etc.) en **español**, consistente con el resto de la documentación del proyecto.

Antes de empezar cualquier feature: revisa si ya existe spec relacionada en `openspec/specs/`, y si no, arranca con `/opsx:propose` en vez de ir directo al código.

## CI/CD

Ver [`CI_CD.md`](./CI_CD.md) y [`.github/workflows/`](./.github/workflows) — todo PR debe pasar lint, type check y build antes de mergear.
