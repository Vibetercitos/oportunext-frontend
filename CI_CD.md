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
7. `npx playwright install --with-deps chromium` y `npm test` — pruebas de componentes en Chromium real (Vitest Browser Mode + MSW)
8. `npm run build` — build de producción con Vite (agrega la política de seguridad de contenido y `Referrer-Policy`)

Un PR no debería poder mergearse si cualquiera de estos pasos falla (configurar como *required check* en la protección de rama).

## CD — `cd.yml`

Se ejecuta en cada push a `main`.

1. Build de producción (`npm run build`, genera `dist/`)
2. Deploy del contenido estático

El paso de deploy está como placeholder — reemplazar por el proveedor elegido:

- **Vercel / Netlify / Cloudflare Pages**: integración nativa con Git, normalmente no necesita este workflow (se puede desactivar `cd.yml` y conectar el repo directo al proveedor).
- **S3 + CloudFront**: `aws s3 sync dist/ s3://<bucket>` + invalidación de cache.
- **Servidor propio / Docker**: construir una imagen Nginx que sirva `dist/` y publicarla igual que el backend.

## Variables y secretos necesarios

Definir en *Settings → Environments → production* del repo de GitHub:

| Secreto | Descripción |
|---|---|
| `VITE_API_URL` | URL pública del backend (se inyecta en build time y se agrega al `connect-src` de la política de seguridad de contenido) |
| *(según proveedor de hosting)* | Token/credenciales de despliegue |

## Ambientes sugeridos

- **Preview**: build automático por PR (si se usa Vercel/Netlify, viene incluido).
- **Production**: deploy automático al mergear a `main`.
