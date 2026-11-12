# Tasks

## 1. Fundación visual

- [x] 1.1 Configurar Tailwind v4 con tokens semánticos de marca, categorías, estados, radios, sombras y tipografías.
- [x] 1.2 Reemplazar estilos base `slate/emerald` por tokens del design system en la navegación y componentes nuevos.
- [x] 1.3 Crear componentes reutilizables mínimos en `shared/ui`: `Button`, `Badge`, `Chip`, `Toggle`, `SegmentedControl`, `Avatar` y `StatTile`.

## 2. Mock navegable

- [x] 2.1 Crear entidades visuales para categorías y convocatorias.
- [x] 2.2 Crear pantallas mock para búsqueda, detalle, perfil, postulaciones, gestor y admin.
- [x] 2.3 Conectar rutas protegidas por rol a las pantallas mock.

## 3. Specs y pruebas

- [x] 3.1 Agregar prueba Browser Mode que verifique render de pantallas mock principales.
- [x] 3.2 Mantener las pruebas existentes de autenticación y navegación contra MSW.
- [x] 3.3 Actualizar el script FSD para que Steiger corra de forma reproducible en el entorno local.

## 4. Verificación

- [x] 4.1 `npm run lint`
- [x] 4.2 `npm run lint:fsd`
- [x] 4.3 `npx tsc -b --noEmit`
- [x] 4.4 `npm test`
- [x] 4.5 `npm run build`
