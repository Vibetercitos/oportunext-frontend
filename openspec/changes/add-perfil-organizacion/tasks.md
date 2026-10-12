# Tasks

## 1. Entidad y API

- [x] 1.1 `pages/perfil-organizacion/model/organization-profile.ts`: tipos y catálogo de rubro
- [x] 1.2 `pages/perfil-organizacion/api/organization-profile-api.ts`: cliente API (obtener, guardar, subir/confirmar imágenes)

## 2. Formulario y subida de imágenes (gestor)

- [x] 2.1 `MiOrganizacionPage.tsx`: formulario con descripción, rubro, ubicación, redes sociales, y verificar con tests de componente "Guardar el perfil" y "Guardar sin completar nada"
- [x] 2.2 `UploadOrganizationImageCard.tsx`: logo + galería, flujo de 2 pasos, y verificar con tests de componente "Subir o reemplazar el logo", "Agregar una imagen a la galería", "Archivo no soportado"

## 3. Vista de lectura (voluntario)

- [x] 3.1 `OrganizacionPage.tsx`: muestra los campos completados y la lista de convocatorias publicadas, y verificar con tests de componente "Perfil completo" y "Perfil sin completar"

## 4. Rutas y menú

- [x] 4.1 `ROUTES.myOrganization` (`/manager/organization`, rol `manager`) y `ROUTES.organizationDetail` (`/organizations/:id`, cualquier rol autenticado)
- [x] 4.2 Agregar "Mi organización" al menú del gestor (`MENU_BY_ROLE.manager`)

## Workflow follow-up

- Archivar el change una vez revisado e implementado.
- Depende de `autenticacion` (frontend) y de `organizaciones` (backend) con contrato de API estable.
- Cuando `busqueda-convocatorias` se implemente, enlazar desde el detalle de convocatoria a `/organizations/:id`.
