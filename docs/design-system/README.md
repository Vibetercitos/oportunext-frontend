# OportuNext · Guía de Design System (handoff para desarrollo)

Esta carpeta es el **contrato visual** del MVP 1. Un agente (o persona) que vaya a implementar la SPA debe leerla antes de escribir UI. No es código de producción: es la especificación para construirlo en **React + TypeScript + Tailwind**, respetando **Feature-Sliced Design v2.1** (ADR-006) y el flujo **OpenSpec** del repo.

## Archivos de esta carpeta

| Archivo | Qué es |
|---|---|
| `README.md` | Esta guía: cómo usar el mock, setup de Tailwind, mapeo de pantallas a FSD, checklist de implementación. |
| `tokens.css` | **Fuente de verdad** de colores, tipografía, radios y sombras (variables CSS). |
| `tailwind.preset.ts` | Los mismos tokens como preset de Tailwind (alias `bg-brand`, `bg-cat-educacion-soft`, …). |
| `componentes.md` | Catálogo de componentes: variantes, props, estados, clases y capa FSD de cada uno. |

## El mock es la referencia visual (no copiar px a ojo)

El diseño vive como un artefacto **Design "OportuNext — MVP 1 · UI"** (16 artboards). Es un **mock estático**: sirve para ver layout, jerarquía, estados e interacciones esperadas. Al implementar:

- Toma colores/espaciados/tipos de `tokens.css`, **no** del render del mock.
- Cada artboard = una pantalla. El mock muestra el estado "ideal" con datos de ejemplo; la data real viene del backend NestJS (contratos Zod del paquete `contracts`).
- Las micro-interacciones del mock (hover, foco, abrir detalle) indican el **comportamiento esperado**, no una animación literal.

## Marca y principios (resumen)

- **Tipografía**: *Gabarito* (titulares/números/categorías) + *Figtree* (interfaz/texto) + *Spline Sans Mono* (IDs y datos, solo admin).
- **Color**: lienzo neutro (`paper`/`surface`), **teal `#0E8577` = acción**, y un **sistema multicolor por categoría** (educación, ambiente, salud, cultura, animales, alimentación) que da la diversidad cromática. Estados con semánticos.
- **Firma**: el **arco** (tope redondeado de imágenes).
- **Dos registros**: lado voluntario = vivaz y colorido; lado admin = utilitario y denso (tipo Jira).
- Detalle completo de reglas en `componentes.md` → "Reglas de estilado transversales".

## Setup de Tailwind (el frontend aún no lo tiene)

Tailwind no está instalado todavía (el repo es React+Vite+TS). Pasos:

```bash
npm i -D tailwindcss @tailwindcss/vite   # Tailwind v4 con el plugin de Vite
```

```ts
// vite.config.ts  → añadir el plugin
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

Fuentes (en `index.html` o con `@fontsource`): Gabarito, Figtree, Spline Sans Mono.

Carga los tokens y el preset. Con Tailwind v4 se puede mapear vía `@theme` desde `tokens.css`; si se usa v3, consumir `tailwind.preset.ts` como `presets: [onPreset]`. Mantener `tokens.css` y el preset **sincronizados** (misma paleta).

> Antes de implementar cualquier pantalla: crear/actualizar su spec en `openspec/` (regla del repo, ver `CLAUDE.md`). Esta guía es el "cómo se ve"; OpenSpec es el "qué hace".

## Mapeo de pantallas (artboard del mock) → `pages/` (FSD)

| Artboard | Rol | `pages/` sugerida |
|---|---|---|
| Crear cuenta / Iniciar sesión | Todos | `pages/auth` (login · registro · set-password · recuperación) |
| Mi perfil | Voluntario | `pages/perfil` |
| Descubrir (feed) + Buscar (mapa) | Voluntario | `pages/buscar-convocatorias` (vistas lista y mapa, mismos filtros) |
| Detalle de convocatoria | Voluntario | `pages/convocatoria-detalle` |
| Mis postulaciones | Voluntario | `pages/mis-postulaciones` |
| Perfil de la organización | Gestor | `pages/organizacion-perfil` |
| Nueva convocatoria | Gestor | `pages/gestor-convocatoria-nueva` |
| Mis convocatorias | Gestor | `pages/gestor-convocatorias` |
| Postulantes | Gestor | `pages/gestor-postulantes` |
| Perfil del postulante | Gestor/Org | `pages/postulante-detalle` |
| Admin · Convocatorias | Admin | `pages/admin-convocatorias` |
| Admin · Denuncias | Admin | `pages/admin-denuncias` |
| Admin · Organizaciones | Admin | `pages/admin-organizaciones` |
| Admin · Usuarios | Admin | `pages/admin-usuarios` |

Capas FSD (ADR-006): `app` (router con guardas por rol, providers, estilos globales + tokens) · `pages` · `widgets` (app-header, admin-shell, data-table, master-detail, feed) · `features` (filtrar, postular, denunciar, auth, editar-perfil/organizacion, publicar-convocatoria, revisar-postulantes, moderar) · `entities` (categoria, convocatoria, postulacion, perfil, organizacion, usuario) · `shared` (ui kit, tokens, permisos, rutas, cliente API con Zod). Reglas: pages-first, solo importar de capas inferiores, API pública por `index.ts`, `@x` solo entre entities, verificado con Steiger en CI. La UI oculta por rol; **autoriza el backend**.

## Checklist de implementación (orden sugerido)

1. **Fundaciones** (`app` + `shared`): instalar Tailwind, cargar `tokens.css`, preset, fuentes; crear `shared/ui` con los primitivos (`Button`, `Field`, `Badge/StatusPill`, `Chip`, `SegmentedControl`, `Toggle`, `Avatar`, `StatTile`, `Dropzone`, `ProgressRing/Bar`, `IconButton`).
2. **Entities**: `categoria` (diccionario color/etiqueta + `CategoryTag`), `convocatoria` (`ConvocatoriaCard` 3 variantes, badges de estado, `MapPin`), `postulacion` (`JourneyStepper`, badge), `perfil`, `organizacion`, `usuario`.
3. **Widgets**: `app-header` (por rol), `convocatoria-feed`, `admin-shell` + `admin-data-table` + `master-detail`.
4. **Features** por flujo, empezando por el del voluntario (filtrar → detalle → postular → seguimiento), luego gestor, luego admin.
5. **Pages**: ensamblar según la tabla de arriba; conectar a la API cuando el contrato Zod exista.
6. **Calidad**: cada PR pasa lint + type-check + build (CI_CD.md); respetar reglas FSD (Steiger) y accesibilidad AA.

## Qué NO está en el MVP 1 (no construir aún)

Matching IA, ingesta automática de convocatorias, métricas del administrador (ver `oportunext-arquitectura/docs/mvp1-alcance-y-flujos.md`).
