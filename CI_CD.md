# CI/CD — oportunext-frontend

## Resumen

Pipeline basado en GitHub Actions, definido en [`.github/workflows/`](./.github/workflows). Repo independiente — `oportunext-backend` vive en su propio repositorio.

## CI — `ci.yml`

Se ejecuta en cada push y pull request hacia `main` o `develop`.

1. Checkout del código
2. Setup de Node con la versión de `.nvmrc` (24) y cache de npm
3. `npm ci` — instalación reproducible de dependencias
4. `npm run lint` — oxlint
5. `tsc -b --noEmit` — verificación de tipos
6. `npm run lint:fsd` — reglas de Feature-Sliced Design con Steiger
   - `npm run check:compiler` — React Compiler optimiza todos los componentes y hooks; falla si alguno queda sin optimizar, salvo las excepciones documentadas en `scripts/react-compiler-check.mjs`
7. `npx playwright install --with-deps chromium` y `npm test` — pruebas de componentes en Chromium real (Vitest Browser Mode + MSW)
8. `npm run build` — build de producción con Vite (agrega la política de seguridad de contenido y `Referrer-Policy`)

Un PR no debería poder mergearse si cualquiera de estos pasos falla (configurar como *required check* en la protección de rama).

## CD — `cd.yml`

Se ejecuta en cada push a `main`. Despliega a **Railway** (mismo proyecto que el backend, `oportunext-backend`, servicio `frontend`, único entorno de desarrollo compartido por el equipo).

`railway up --service frontend --ci` sube el código; Railway lo construye con el `Dockerfile` del repo (Node para el build de Vite, Nginx para servirlo) y pasa `VITE_API_URL` como build `ARG` automáticamente, porque ya está seteada como variable del servicio (referenciando el dominio público del backend: `${{backend.RAILWAY_PUBLIC_DOMAIN}}`). No hace falta un paso de build separado en el workflow — el build ocurre dentro de la imagen.

## Variables y secretos necesarios

**Secreto de GitHub** (*Settings → Environments → development* del repo): solo **`RAILWAY_TOKEN`** — un token de proyecto generado desde el dashboard de Railway (*Project Settings → Tokens*), con acceso al proyecto `oportunext-backend`.

`VITE_SITE_URL` (opcional) es la URL pública del sitio para la vista previa de enlaces (`og:url`, `og:image`); por defecto `https://oxtunity.com`. Se define igual que `VITE_API_URL`, como variable del servicio `frontend`, solo si el dominio cambia.

`VITE_API_URL` **no** es un secreto de GitHub — es una variable del servicio `frontend` en Railway (ver arriba), administrada con `railway variable set VITE_API_URL=... --service frontend` o desde el dashboard.

## Ambientes

Por ahora, un solo entorno (`development` en Railway, usado como entorno de desarrollo del equipo — ver `CLAUDE.md`). Si el proyecto necesita un ambiente de preview por PR más adelante, Railway lo soporta creando un environment nuevo por rama.
