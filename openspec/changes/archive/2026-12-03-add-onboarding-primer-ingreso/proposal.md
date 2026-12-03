# Propuesta: onboarding de primer ingreso

## Why

Tras iniciar sesión, los universitarios y los gestores llegan directamente a la pantalla de su rol, sin orientación sobre qué hacer primero. Una guía opcional les permite aprovechar las pantallas existentes para avanzar hacia su primera postulación o su primera convocatoria.

## What Changes

- Mostrar una guía de primeros pasos en el primer ingreso autenticado de universitarios (rol voluntario) y de organizadores o empresas (rol gestor de una organización habilitada).
- Guiar al universitario a completar su perfil y descubrir convocatorias, y al gestor a revisar el perfil de su organización y preparar su primera convocatoria.
- Mantener abierta la guía en curso, con ayuda contextual no bloqueante, opción de omitir y avance guardado para retomar.
- No cambiar el registro, el alta de organizaciones, los permisos ni las reglas de postulación o publicación. El rol administrador queda fuera del recorrido.

## Capabilities

### New Capabilities

- `onboarding`: guía de primer ingreso por rol, con avance por cuenta y opción de retomarla.

### Modified Capabilities

La guía enlaza a los flujos existentes. La vista de lectura del perfil voluntario indica cuándo faltan datos y cómo acceder a la edición, sin cambiar los requisitos.

## Impact

- Frontend: pantallas de inicio de voluntario y gestor, con enlaces a perfil, búsqueda y gestión de convocatorias.
- Backend: definir durante el diseño cómo identificar el primer ingreso y conservar el estado por cuenta. Los formularios y las reglas de negocio existentes se reutilizan.
