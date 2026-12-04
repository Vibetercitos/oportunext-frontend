# oXtunity — Frontend

SPA de **oXtunity** («Multiplica lo que puedes lograr»; antes OportuNext), plataforma que centraliza convocatorias de voluntariado y permite a los voluntarios buscarlas por área, modalidad, horario y ubicación, postular y hacer seguimiento, mientras las organizaciones publican y gestionan a sus postulantes desde un solo canal.

Proyecto del curso *Taller de Aplicaciones Sociales* (UNMSM, Grupo 4). El contexto completo del producto (MVP, alcance, flujos, ADRs y diagramas C4) vive en el repo [`oportunext-arquitectura`](https://github.com/Vibetercitos/oportunext-arquitectura) — léelo antes de implementar una feature nueva.

## Stack

- **React** + **Vite** + TypeScript.
- API consumida: [`oportunext-backend`](https://github.com/Vibetercitos/oportunext-backend) (NestJS hexagonal).
- Oxlint para lint (type-aware rules disponibles, ver abajo).

## Roles y pantallas (MVP 1)

| Rol | Pantallas principales |
|---|---|
| Voluntario | Registro/login, perfil, búsqueda (lista y mapa), detalle de convocatoria, mis postulaciones |
| Gestor (organización piloto) | Mis convocatorias / nueva convocatoria, postulantes |
| Administrador | Denuncias, organizaciones piloto |

Fuera del MVP 1 (quedan para después): Matching IA, ingesta automática de convocatorias, métricas para el administrador, LinkedIn, registro abierto de organizaciones.

## Desarrollo local

```bash
nvm use                         # Node 24, la versión de .nvmrc
cp .env.example .env            # VITE_API_URL apunta al backend local
npm install
npm run dev
```

## Pruebas

```bash
npx playwright install chromium # una sola vez: navegador para las pruebas
npm test                        # pruebas de componentes en Chromium real (Vitest Browser Mode + MSW)
npm run lint:fsd                # reglas de Feature-Sliced Design (Steiger)
```

## Build

```bash
npm run build
npm run preview
```

## Lint

```bash
npm run lint
```

Si se desarrolla como aplicación de producción, se recomiendan reglas type-aware instalando `oxlint-tsgolint` y editando `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

Ver la [documentación de reglas de Oxlint](https://oxc.rs/docs/guide/usage/linter/rules) para la lista completa.

## Especificaciones (OpenSpec)

Este repo usa [OpenSpec](https://github.com/Fission-AI/OpenSpec) para spec-driven development: antes de implementar una feature se escribe la propuesta y la spec en `openspec/`, se revisa, y recién después se implementa. Ver [`CLAUDE.md`](./CLAUDE.md) para el contexto que debe leer cualquier asistente de IA antes de tocar código.

## CI/CD

Ver [`CI_CD.md`](./CI_CD.md) y [`.github/workflows/`](./.github/workflows).
