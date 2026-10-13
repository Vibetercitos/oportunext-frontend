# Tasks

## 1. Base: dependencias, seguridad y mapa

- [x] 1.1 Instalar `leaflet` 1.9.4, `react-leaflet` 5.0.0 y `@types/leaflet`; agregar `VITE_MAP_TILE_URL` a la configuración; en el plugin de seguridad del build permitir los mosaicos y `res.cloudinary.com` en `img-src`, `api.cloudinary.com` en `connect-src`, y cambiar `Referrer-Policy` a `strict-origin-when-cross-origin`; verificar que `npm run build` genera ambas etiquetas con esos valores
- [x] 1.2 `shared/ui/map`: `MapView` con mosaicos de OpenStreetMap, atribución visible y marcador opcional arrastrable o colocable con un clic (`divIcon` con clases de Tailwind), y verificar con test de componente la atribución y que mover el marcador avisa la nueva posición. **Datos:** la posición la recibe por props; el mapa no llama a la API
- [x] 1.3 `entities/convocatoria` y `entities/categoria`: tipos del contrato de la API, `OpportunityStatusBadge` y mapeo de la categoría de la API a `CATEGORY_META`, y verificar con test unitario el mapeo de las 6 categorías y de los 4 estados. **Datos:** tipos de las respuestas del backend
- [x] 1.4 Backend falso de MSW (`test/msw/opportunity-backend.ts`): convocatorias, ubicaciones, geocodificación, firma, subida a Cloudinary y mosaicos, con las mismas reglas de estado y errores `fields` del contrato

## 2. Features (con tests de componente: Vitest Browser Mode + MSW)

- [x] 2.1 `features/publicar-convocatoria`: formulario con las secciones del mock, vista previa, "Guardar borrador" y "Publicar convocatoria", y errores `fields` del backend en cada campo; verificar "Publicación exitosa", "Guardar un borrador", "Datos obligatorios incompletos" y "Fechas inválidas". **Datos:** lo escrito es estado local hasta guardar; la convocatoria guardada y los errores vienen del backend
- [x] 2.2 Ubicación (`LocationPicker` en `pages/gestor-convocatoria-nueva`, porque solo esa página la usa): departamento, provincia y distrito encadenados, dirección, "Ubicar" y `MapView` con marcador arrastrable; verificar "Confirmar ubicación geocodificada", "Dirección no encontrada" y "Convocatoria virtual". **Datos:** listas y punto central del distrito y resultado de "Ubicar" vienen del backend; la posición del marcador es estado local hasta guardar
- [x] 2.3 Imágenes (`OpportunityImages` en `pages/gestor-convocatoria-nueva`): imagen principal y galería con firma, subida a Cloudinary, confirmación y quitar; verificar "Agregar la imagen principal", "Imagen no permitida" y "Galería llena". **Datos:** la firma y la URL de entrega vienen del backend; el archivo elegido es estado local

## 3. Páginas

- [x] 3.1 `pages/gestor-convocatoria-nueva`: crear (`/manager/opportunities/new`) y editar (`/manager/opportunities/:id/edit`), creando el borrador antes de la primera imagen; verificar "Seguir editando un borrador" y "Convocatoria cerrada o dada de baja"
- [x] 3.2 `pages/gestor-convocatorias`: lista conectada a `GET /opportunities/mine` con tarjetas por estado, sin las cifras de postulantes del mock; verificar "Ver mis convocatorias", "Sin convocatorias" y "Convocatoria dada de baja". **Datos:** convocatorias y estados vienen del backend

## 4. Verificación de extremo a extremo (integración con MSW)

- [x] 4.1 Crear un borrador → agregar la imagen principal → ubicar en Cusco y ajustar el marcador → publicar → aparece publicada en "Mis convocatorias", y verificar que pasa en CI
- [x] 4.2 Una convocatoria propia dada de baja muestra el motivo en "Mis convocatorias" y no se puede editar, y verificar que pasa en CI

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Avisar a Alwin que `shared/ui/map` queda disponible para `busqueda-convocatorias`.
