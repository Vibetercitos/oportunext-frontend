# Proposal

## Why

oXtunity se lanzará por LinkedIn. Hoy `/` lleva al login y la búsqueda y el detalle piden sesión: quien llega desde un post no ve nada antes de crear una cuenta, y la vista previa del enlace sale sin imagen ni descripción. El backend ya abre la búsqueda y el detalle a visitantes (`add-exploracion-publica` en `oportunext-backend`).

## What Changes

- **Landing pública en `/`** para visitantes: concepto de marca (Talento × Oportunidades, lema «Multiplica lo que puedes lograr»), convocatorias abiertas reales, cómo funciona y contacto para organizaciones. Con sesión, `/` sigue llevando al inicio del rol.
- **Búsqueda y detalle sin sesión** (`AllowVisitor`): un visitante ve el encabezado con «Iniciar sesión» y «Crear cuenta»; no ve recomendaciones, saludo ni «Denunciar»; en el detalle, «Crea tu cuenta para postular» y «Ya tengo cuenta» lo devuelven a la convocatoria (`?from=`, que el registro conserva hasta el login).
- **Lema** cambia a «Multiplica lo que puedes lograr» (`BRAND_TAGLINE`, `<title>`, descripción).
- **Vista previa de enlaces**: etiquetas Open Graph y Twitter en `index.html`, imagen `public/og-image.png` (1200×630, colores y fuentes de la marca) y `og:url`/`og:image` absolutos desde `VITE_SITE_URL` (por defecto `https://oxtunity.com`). `robots.txt` permite rastrear lo público.
- Sin cambios de colores ni de tokens del sistema de diseño.

## Fuera de alcance

Vista previa propia por convocatoria (título e imagen de cada una): los rastreadores no ejecutan JavaScript, así que requiere generar el HTML en el servidor; queda como cambio aparte.
