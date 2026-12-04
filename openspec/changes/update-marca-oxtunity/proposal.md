# Proposal

## Why

El producto cambia de nombre: **OportuNext** pasa a ser **oXtunity** (juego de palabras con *o-por-tunity*), con el dominio `oxtunity.com` y el lema **«Multiplica tus oportunidades»**. La interfaz debe mostrar la marca nueva de forma consistente; hoy el nombre y el símbolo están repetidos a mano en tres lugares y el favicon es el de Vite.

## What Changes

- Nuevo símbolo oX: el arco del design system con una «o» blanca y una «×» azafrán (el «multiplica» del lema).
- Wordmark «oXtunity» con la X destacada, en un solo componente (`Logo`, `BrandMark`, `BrandName`) que usan el acceso, el encabezado y el panel de administración.
- El lema aparece en las pantallas de acceso; el título y la descripción de la página usan el nombre y el lema.
- Favicon con el símbolo nuevo.
- Los textos visibles («Empieza en …», definir contraseña, consentimiento) dicen oXtunity. El consentimiento indica `soporte@oxtunity.com` como canal para ejercer los derechos sobre los datos.

## Fuera de alcance

- Identificadores técnicos (`oportunext.session` en `localStorage`, candado de sesión, carpetas de Cloudinary, nombre del paquete y de los repos): cambiarlos cerraría las sesiones abiertas o rompería archivos y despliegues.
- La versión del consentimiento (`CONSENT_VERSION`) no cambia en este cambio; ver `tasks.md`.

## Impact

- `shared/ui/logo`, `shared/ui/auth-layout`, `widgets/role-menu`, `pages/admin-panel`, `index.html`, `public/favicon.svg`, textos y pruebas que mencionan la marca; README, CLAUDE.md y encabezados del design system.
