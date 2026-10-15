# Design

## Context

Depende de `autenticacion`, `perfil-voluntario` (gate de perfil completo) y `busqueda-convocatorias` (el botón "Postular" vive en `pages/detalle-convocatoria`). Consume `postulaciones` de `oportunext-backend`.

## Goals / Non-Goals

**Goals:**
- Que el gate de "perfil incompleto" se resuelva en el cliente antes de llamar a la API cuando sea posible (mejor UX), sin que eso reemplace la validación real del backend.

**Non-Goals:**
- Notificaciones push/en-app de cambio de estado (el spec solo pide verlo al entrar a "Mis postulaciones" — el correo lo maneja el backend).

## Decisions

### Ubicación en FSD
- `entities/application`: modelo, tipos y API con rutas y estados en inglés.
- `entities/application/ui/ApplyButton`: acción de postular, consumida por el detalle de convocatoria mediante `index.ts`; permanece en este slice porque Steiger marca una feature con un solo uso como insignificante.
- `pages/my-applications/ui/ApplicationCard`: acción de retirar visible en estados `submitted` e `in_review`.
- `pages/my-applications`: adapta el mock actual de "Mis postulaciones" al contrato real.

### Chequeo de perfil completo en el cliente es una optimización de UX, no la autorización real
Antes de mostrar el botón "Postular" habilitado, el cliente consulta si el perfil está completo (mismo dato que ya expone `perfil-voluntario`) y si no, redirige a completarlo. La llamada real a `POST /opportunities/:id/applications` igual puede fallar por este motivo si el estado del cliente quedó desactualizado.

**Por qué:** evita el viaje de ida y vuelta innecesario cuando ya se sabe de antemano que va a fallar, pero la fuente de verdad de la autorización sigue siendo el backend — el cliente nunca debe asumir que puede saltarse esa validación.

### Datos de la lista y navegación al detalle
`GET /applications/mine` entrega título, organización y categoría junto al estado; la página no fabrica estos datos. Cada tarjeta enlaza al detalle de Shamir por `opportunityId`. Ese detalle muestra ubicación, descripción, galería de fotos, fechas o cronograma y cupos desde la API de convocatorias. `ApplyButton` se consume desde la API pública de `entities/application`. El detalle consulta `GET /opportunities/:id/applications/mine` para saber si ya postuló, sin depender de la paginación de la lista.

## Riesgos / Trade-offs

- **[Riesgo]** El estado de "perfil completo" en el cliente queda desactualizado si se edita el perfil en otra pestaña → **[Mitigación]** aceptado: el peor caso es un intento de postular que el backend rechaza con un mensaje claro, no una inconsistencia de datos.
