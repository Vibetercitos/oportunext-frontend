# Proposal

## Why

La SPA tenía tres listas de causas:

- `interestOptions` en `pages/perfil`: 5 valores en español, sin animales.
- `categoryOptions` en `pages/perfil-organizacion`: una copia literal de la anterior.
- `CATEGORY_VALUES` en `entities/categoria`: las 6 categorías de la convocatoria, en inglés.

Por eso nadie podía marcar interés por animales y una organización solo podía declarar un rubro. El change hermano `update-catalogo-causas` de oportunext-backend unifica el catálogo. Este change es su lado en la SPA (C1 del plan de corrección, `oportunext-arquitectura/docs/investigacion/plan-correccion-datos.md`).

## What Changes

- **Un solo catálogo en `entities/categoria`:** `CATEGORY_OPTIONS` (valor y nombre) y `toCategoryValue` / `toCategoryValues`, que traducen los códigos anteriores en español y descartan lo desconocido.
- **Perfil del voluntario:**
  - Los intereses son las 6 causas, incluida *Animales*, y se envían con los códigos del catálogo.
  - Al leer el perfil, los códigos anteriores se traducen.
- **Perfil de la organización:**
  - De una causa a **hasta 3 causas**; al llegar a 3, las demás quedan deshabilitadas.
  - Se envían `causes` y, para el backend actual, `category` con la primera.
  - Al leer, se usa `causes` o, si no viene o viene vacía, `category`.
  - La vista previa y la página pública muestran todas las causas.

## Capabilities

### New Capabilities

### Modified Capabilities
- `perfil-voluntario`: los intereses salen del catálogo único de causas.
- `perfil-organizacion`: el rubro pasa a ser hasta 3 causas del catálogo único.

## Impact

- `entities/categoria` (catálogo y traducción), `pages/perfil` (modelo, API y formulario), `pages/perfil-organizacion` (modelo, API, formulario, vista previa y página pública).
- MSW: `organization-profile-backend` guarda `causes` y devuelve `causes` y `category`.
- **Orden de despliegue:** esta SPA antes que el backend. Contra el backend actual:
  - Los intereses viajan con los códigos nuevos, que ese backend guarda como texto y la migración del backend nuevo ya reconoce.
  - El rubro viaja en `category` con el código de la primera causa.
