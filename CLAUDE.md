# CLAUDE.md

Instrucciones de proyecto para cualquier asistente de IA (Claude Code u otro) que trabaje en este repo. Léelo antes de escribir o modificar código.

## Qué es este proyecto

SPA frontend de **oXtunity** (antes OportuNext; los repos y los identificadores técnicos conservan `oportunext`), plataforma que reúne oportunidades para potenciar el perfil académico de los estudiantes — becas, investigación, prácticas, escuelas de verano, intercambios y voluntariados (ADR-023) — con búsqueda, calendario de cierres, postulación y seguimiento para el curso *Taller de Aplicaciones Sociales* (UNMSM, Grupo 4).

El contexto de producto completo — hipótesis, alcance del MVP, flujos, criterios de aceptación, ADRs y diagramas C4 — vive en el repo hermano [`oportunext-arquitectura`](https://github.com/Vibetercitos/oportunext-arquitectura) (`docs/mvp1-alcance-y-flujos.md`, `docs/erd.md`, `docs/adr/`, `plataforma-voluntariados.dsl`). Este repo es solo la SPA; no dupliques esa documentación acá, enlázala.

Consume la API de [`oportunext-backend`](https://github.com/Vibetercitos/oportunext-backend) (NestJS hexagonal).

## Stack

- Node 24 (fijado en `.nvmrc` y `engines`; usa `nvm use`), React + Vite + TypeScript.
- Tailwind CSS v4 para los estilos; los componentes base viven en `shared/ui`.
- Oxlint para lint y Steiger para las reglas de Feature-Sliced Design.
- React Router, React Hook Form y Zod (decididos en el change archivado `2026-10-12-add-autenticacion`; el comportamiento vigente está en la spec `openspec/specs/autenticacion`).
- Pruebas de componentes en navegador real: Vitest Browser Mode + Playwright + MSW (ADR-013).
- **React Compiler** (React 19) memoiza en el build: no escribas `useMemo`, `useCallback` ni `memo` a mano.
  - React Compiler 1.0 deja sin optimizar, sin avisar, los componentes con `try/finally`, con ternarios, `?.`, `??` o `&&` dentro de un `try/catch`, o con `import()` dinámico. Lleva esa lógica fuera del componente o después del `try/catch`.
  - `npm run check:compiler` lo verifica en el CI y dice cómo corregir cada caso.
  - Usa Babel 7: con Babel 8, el compilador 1.0 falla en las props con valor por defecto.

## Roles y pantallas

- **Voluntario** (en pantalla, «Estudiante»): registro/login, perfil, guía de primeros pasos, búsqueda (lista, mapa y calendario de cierres), recomendaciones para ti, detalle de convocatoria (las externas enlazan a su fuente oficial), mis postulaciones, denunciar convocatoria.
- **Gestor** (solo organizaciones piloto): publicar convocatoria con ubicación geocodificada, revisar postulantes, perfil de la organización y métricas de sus convocatorias.
- **Administrador**: panel de administración (organizaciones, convocatorias, usuarios y denuncias), alta de organizaciones piloto con su gestor y métricas de la plataforma (RF-11).

Ya existen y no son trabajo futuro: las recomendaciones (ADR-018, sin LLM), las convocatorias externas que llegan por la ingesta diaria del backend (ADR-023) y las métricas (RF-11). Fuera del alcance actual: la integración con LinkedIn (RF-12).

## Convenciones de Feature-Sliced Design v2.1

- Capas: `app`, `pages`, `widgets`, `features`, `entities`, `shared` (sin `processes`).
- **Pages first:** el código vive en la página; se extrae a `widgets`, `features` o `entities` solo cuando lo usan varias páginas.
- Cada capa importa solo de las capas inferiores. `shared` no importa de `entities`, `features` ni `app`: si necesita comportamiento de arriba, `app` se lo inyecta.
- Sin imports entre slices de la misma capa, salvo `@x` entre `entities`.
- Cada slice expone su API pública en `index.ts`, sin `export *`; entre slices se importa con el alias `@/`.
- El menú y las guardas por rol son ayudas de navegación: la autorización la aplica el backend.
- Steiger valida estas reglas en CI.

## Idioma del código

- **Código siempre en inglés:** carpetas, archivos, slices, módulos, clases, funciones, variables, tipos, rutas de la API, tablas, columnas y valores de enums.
- **En español:** los textos que ve el usuario y la documentación (specs de OpenSpec, ADRs, README, CLAUDE.md).
- **Deuda conocida:** algunos slices quedaron en español: en `pages`, `buscar-convocatorias`, `convocatoria-detalle`, `gestor-*`, `perfil` y `perfil-organizacion`; en `features`, `publicar-convocatoria`; en `entities`, `categoria`, `convocatoria` y `ubicacion`. Steiger no revisa el idioma, por eso nadie lo detectó. No copies ese patrón: los slices nuevos van en inglés, y el renombre de los existentes queda pendiente.
- Las specs usan los términos del negocio en español; al implementar se traducen con este glosario. Si aparece un término nuevo, se agrega aquí antes de usarlo en el código.

| Dominio (specs) | Código |
|---|---|
| Roles: voluntario, gestor, administrador (en pantalla, el voluntario es «Estudiante» y quien postula, «postulante») | `volunteer`, `manager`, `admin` |
| identidad | `identity` |
| organización | `organization` |
| perfil | `profile` |
| convocatoria | `opportunity` |
| postulación | `application` |
| denuncia | `report` |
| moderación | `moderation` |
| notificación | `notification` |
| búsqueda, cerca de mí | `search`, `nearby` |
| Estados de convocatoria: borrador, publicada, cerrada/vencida, dada de baja | `draft`, `published`, `closed`, `removed` |
| Estados de postulación: enviada, en revisión, aceptada, rechazada, retirada | `submitted`, `in_review`, `accepted`, `rejected`, `withdrawn` |
| Estados de denuncia: pendiente, desestimada, confirmada | `pending`, `dismissed`, `upheld` |
| Categoría de convocatoria: educación, medio ambiente, salud, cultura, animales, alimentación | `education`, `environment`, `health`, `culture`, `animals`, `food` |
| Modalidad: presencial, híbrida, virtual | `in_person`, `hybrid`, `remote` |
| Ubicación, ubigeo (departamento, provincia, distrito) | `location` (`department`, `province`, `district`) |
| Habilidades deseadas, requisitos, cupos, horario | `skills`, `requirements`, `slots`, `schedule` |
| Origen de la baja: denuncia, administrador | `report`, `admin` |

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
