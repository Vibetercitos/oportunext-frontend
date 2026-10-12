# OportuNext · Catálogo de componentes

Especificación de cada componente del design system para implementarlo en **React + TypeScript + Tailwind**, respetando **Feature-Sliced Design v2.1** (ADR-006). Cada componente indica: capa FSD donde vive, variantes, props, estados, clases Tailwind de referencia, accesibilidad y en qué artboard del mock se ve.

> Regla de oro: los colores, radios, sombras y tipografías salen de `tokens.css` / `tailwind.preset.ts`. No se "ojea" color del mock ni se escriben hex sueltos.

Convención de nombres de clase usada abajo: alias del preset (`bg-brand`, `text-ink`, `bg-cat-educacion-soft`, `shadow-card`, `rounded-xl`, `font-display`…).

---

## Primitivos — capa `shared/ui`

Componentes sin lógica de dominio, reutilizables por cualquier feature/entity.

### `Button`
- **Variantes** (`variant`): `primary` (bg-brand, texto blanco) · `dark` (bg-ink, blanco) · `accent` (bg de una categoría, texto oscuro — p. ej. publicar) · `outline` (borde brand, texto brand) · `ghost` (sin fondo, texto muted) · `danger` (texto danger, borde danger-soft).
- **Tamaños** (`size`): `sm` (text-sm, px-4 py-2) · `md` (text-[15px], px-5 py-3, `rounded-md`) · `lg` (text-base, px-7 py-4, `rounded-md`).
- **Estados**: hover (`hover:brightness-110` en sólidos; `hover:bg-paper` en ghost/outline) · active (`active:translate-y-px`) · `disabled` (bg-neutral-soft, text-faint, `cursor-not-allowed`) · focus (`focus-visible:ring-4 ring-brand`).
- **Props**: `variant`, `size`, `iconLeft?`, `iconRight?`, `fullWidth?`, `as?: 'button'|'a'`, nativas de `<button>`/`<a>`.
- **a11y**: siempre `<button>` o `<a href>` real; si es solo icono, `aria-label`. Área mínima 44px.
- **Mock**: todas las pantallas (ej. "Postular", "Publicar convocatoria", "Dar de baja").

### `IconButton`
- Botón cuadrado 44×44 solo-icono (`rounded-md`), variantes `soft` (bg categoría-soft) / `plain` (bg surface, borde line). Ej. guardar (❤/bookmark), compartir, menú "⋮". `aria-label` obligatorio. **shared/ui**.

### `Field` (label + control + ayuda/error)
- Envuelve `Input` / `Select` / `Textarea`. Props: `label`, `hint?`, `error?`, `required?`.
- **Input/Select/Textarea**: borde `border-line` 1.5px, `rounded-sm`, foco `border-brand ring-4 ring-brand`; error `border-danger` + texto `text-danger`. Select con chevron propio (no nativo).
- **a11y**: `<label htmlFor>`, `aria-invalid` y `aria-describedby` cuando hay error.
- **Mock**: Mi perfil, Nueva convocatoria, Auth.

### `Toggle` (switch)
- Interruptor pill. `on` → bg-brand (o bg-success en admin para activar/desactivar). Perilla blanca. Props: `checked`, `onChange`, `aria-label`. **shared/ui**. Mock: "cerca de mí", admin org/usuarios.

### `SegmentedControl`
- Grupo de 2–3 opciones mutuamente excluyentes (ej. Lista/Mapa, Presencial/Virtual/Híbrida). Activo: bg-surface con sombra o bg-ink. Props: `options`, `value`, `onChange`. Rol `tablist`/`radiogroup`. **shared/ui**.

### `Badge` / `StatusPill`
- Pastilla de estado: `bg-{estado}-soft text-{estado}-text` + punto `bg-{estado}`. `rounded-pill`, text-xs bold.
- Props: `tone: 'success'|'warning'|'danger'|'info'|'neutral'`, `dot?`, `children`.
- El mapeo estado-dominio→tone está en `tokens.css`. **shared/ui** (el mapeo de dominio vive en la entity, ver abajo).

### `Lozenge` (variante admin)
- Igual que Badge pero `rounded-xs` (más cuadrada), densa, para tablas del panel admin.

### `Chip` (filtro / selección)
- Pill accionable con borde. Estados: default (borde line) · `on` (bg-brand/categoría, texto contrastante) · hover `-translate-y-0.5`. Props: `selected`, `onClick`, `leadingDot?`. **shared/ui**; la lógica de filtro vive en la feature.

### `StatTile`
- Bloque de dato: valor grande (`font-display`, 24–40px) + etiqueta (text-xs muted). Fondo: `bg-surface` o un color (ink, categoría-soft) para dar diversidad cromática. **shared/ui**. Mock: detalle (horario/cupos), mis convocatorias, admin.

### `Avatar`
- Círculo/redondeado con iniciales sobre categoría-soft o rol-soft. Tamaños sm/md/lg. `AvatarGroup` opcional. **shared/ui**.

### `Dropzone`
- Área punteada para subir archivo (CV PDF) o imágenes (principal/galería). Muestra archivo cargado con icono + nombre + tamaño + acción "Reemplazar/Cambiar". Valida tipo en cliente (PDF para CV). **shared/ui**; la validación de negocio en la feature.

### `ProgressRing` / `ProgressBar`
- Anillo SVG (completitud de perfil, distancia) y barra (cupos). Props: `value` 0–100, `color`. **shared/ui**. Mock: Mi perfil (anillo 100%), detalle (barra de cupos).

### `AppHeader` navbar → en realidad **widget** (ver abajo)

---

## Entities — capa `entities/<entidad>/ui`

Componentes atados a una entidad del dominio. Exponen API pública por `index.ts`. `@x` solo entre entities.

### `entities/categoria`
- **`CategoryTag`**: pill con punto del color de la categoría (`bg-cat-{x}-soft text-cat-{x}-text`). Fuente única del mapeo categoría→color. Props: `categoria: Categoria`. Reutilizado por tarjetas, filtros, detalle, admin.
- Define el tipo `Categoria` (educacion | ambiente | salud | cultura | animales | alimentacion) y su diccionario de color/etiqueta.

### `entities/convocatoria`
- **`ConvocatoriaCard`** con 3 variantes (`variant`):
  - `featured`: imagen con **arco** (`rounded-t-arch`) teñida del color de categoría, botón guardar, distancia (ProgressRing), tags, CTA. 2 columnas.
  - `compact`: imagen pequeña con arco + título + distancia. Grid del feed.
  - `row`: fila horizontal (franja de color a la izquierda) para listas densas.
  - Hover: `-translate-y-1 shadow-card`, imagen `group-hover:scale-105`.
  - Props: `convocatoria`, `distanciaKm?`, `onSave`, `href`.
- **`EstadoConvocatoriaBadge`**: Badge que traduce `status` del dominio → tone (publicada=success, borrador=neutral, oculta_por_denuncias=warning, dada_de_baja=danger).
- **`MapPin`** / **`MapCallout`**: pin SVG del color de la categoría, con número; callout flotante con resumen. Mock: Buscar (mapa), detalle.
- **`ConvocatoriaDetalleHero`**: portada editorial asimétrica (imagen principal + galería irregular + título montado en tarjeta). Mock: Detalle.

### `entities/postulacion`
- **`EstadoPostulacionBadge`**: enviada=info, en_revision=warning, aceptada=success, rechazada=danger, retirada=neutral.
- **`JourneyStepper`**: línea de progreso de estados (Enviada → En revisión → Decisión) con color por avance. Mock: Mis postulaciones.

### `entities/perfil`
- **`PerfilVoluntarioHeader`**: tarjeta blanca con avatar que monta sobre portada de color (nombre resalta sobre blanco). Mock: Perfil del postulante.
- **`CompletenessRing`** (perfil completo %). Mock: Mi perfil.
- **`HabilidadesList`**, **`CausasList`** (chips de habilidades / causas con color).

### `entities/organizacion`
- **`OrganizacionPublicCard`**: página pública (logo, descripción, categorías, galería, redes). Mock: Perfil de la organización (preview).
- **`OrganizacionRow`** para el admin.

### `entities/usuario`
- **`UsuarioRow`**, **`RoleBadge`** (voluntario/gestor/admin), **`AuditLog`** (registro de auditoría). Mock: admin usuarios, perfil postulante.

---

## Features — capa `features/<accion>`

Interacciones del usuario (verbos). Componen primitivos + entities.

- **`features/filtrar-convocatorias`**: `FilterRail` (chips de modalidad/horario/causa), `CercaDeMiControl` (Toggle + RadiusSelector 5/10/25/50 + "incluir virtuales"), `SearchBar`, `ListaMapaToggle`. Estado de filtros aquí. Mock: Buscar (lista y mapa).
- **`features/postular`**: botón + confirmación; bloquea si perfil incompleto (lleva a completar). Mock: Detalle, Mis postulaciones.
- **`features/denunciar-convocatoria`**: botón + modal (motivo + comentario). Mock: Detalle.
- **`features/guardar-convocatoria`**: IconButton de guardar/favorito.
- **`features/auth`**: formularios registro/login/set-password/recuperación. Mock: Auth.
- **`features/editar-perfil`** (voluntario) y **`features/editar-organizacion`** (gestor): formularios con ChipPicker, Dropzone, preview en vivo.
- **`features/publicar-convocatoria`**: formulario con selector de categoría (color), imágenes, habilidades, modalidad, geocodificación, preview. Mock: Nueva convocatoria.
- **`features/revisar-postulantes`**: cambiar estado (aceptar/rechazar/en revisión). Mock: Postulantes.
- **`features/moderar`** (admin): dar de baja, desestimar/confirmar denuncia, activar/desactivar org/usuario, acciones masivas.

---

## Widgets — capa `widgets`

Bloques compuestos de página.

- **`widgets/app-header`**: navbar según rol (voluntario, gestor con etiqueta frambuesa, admin). Logo, navegación, avatar. La UI oculta lo que el rol no puede; **autoriza el backend**.
- **`widgets/admin-shell`**: layout del panel admin — `Sidebar` oscuro con contadores + área de contenido. Base de todas las pantallas admin.
- **`widgets/admin-data-table`**: tabla densa con `Toolbar` (búsqueda `/`, Filtros, Ordenar, vistas guardadas), selección múltiple + barra de acciones masivas, columnas ordenables, paginación. Estilo utilitario (tipo Jira), `font-mono` para IDs. Mock: Admin · Convocatorias.
- **`widgets/master-detail`**: lista maestra + panel de detalle (organizaciones, usuarios, denuncias). Mock: Admin · Organizaciones / Usuarios / Denuncias.
- **`widgets/convocatoria-feed`**: grilla del feed de descubrimiento (featured + compactas) + rail de filtros. Mock: Descubrir (feed).

---

## Reglas de estilado transversales

- **Jerarquía por rol**: voluntario = vivaz, colorido, tarjetas con arco y hover; admin = denso, sobrio, `font-mono` en datos, color solo en estados/categorías.
- **El teal es solo acción** (botones, foco, enlaces, distancia). El color "ambiente" lo ponen las **categorías**; no teñir todo de teal.
- **Arco** (`rounded-t-arch`) es la firma: úsalo en el área de imagen de tarjetas destacadas, portadas y marco del mapa. Con moderación.
- **Sombras** solo en elementos elevados/interactivos (hover de tarjeta, tarjeta sobre portada). El resto, plano con borde `border-line`.
- **Movimiento**: solo como respuesta a la acción (hover, foco, abrir). Nada de entradas animadas por scroll.
- **Accesibilidad (WCAG AA)**: contraste 4.5:1 (3:1 ≥24px); foco visible (`focus-visible:ring`); respeta `prefers-reduced-motion`; controles reales con `<label>`; `aria-label` en iconos; el color nunca es el único indicador (usar punto + texto en estados).
- **Responsive**: desktop-first (1280–1440) en el mock; al implementar, menús y rails colapsan en móvil (patrón `flex-wrap`, contenido `flex: 999 1 560px`).
