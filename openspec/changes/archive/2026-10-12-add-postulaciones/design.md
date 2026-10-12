# Design

## Context

Depende de `autenticacion`, `perfil-voluntario` (gate de perfil completo) y `busqueda-convocatorias` (el botón "Postular" vive en `pages/detalle-convocatoria`). Consume `postulaciones` de `oportunext-backend`.

## Contrato de la API

Fuente de verdad de los endpoints de `postulaciones` consumidos por las vistas del voluntario:

| Método | Endpoint | Descripción | Cuerpo solicitud | Respuesta éxito |
|---|---|---|---|---|
| `POST` | `/postulaciones` | Postular a una convocatoria | `{ convocatoriaId: string, respuestas?: Record<string, string> }` | `201 Created` `{ id, convocatoriaId, voluntarioId, estado, fechaPostulacion }` |
| `GET` | `/postulaciones/mis-postulaciones` | Listar postulaciones propias | — | `200 OK` Array de `{ id, convocatoriaId, convocatoriaTitulo, organizacionNombre, modalidad, estado, fechaPostulacion, fechaActualizacion }` |
| `DELETE` | `/postulaciones/:id/retirar` | Retirar una postulación activa | — | `200 OK` `{ id, estado: 'retirada' }` |

## Goals / Non-Goals

**Goals:**
- Que el gate de "perfil incompleto" se resuelva en el cliente antes de llamar a la API cuando sea posible (mejor UX), sin que eso reemplace la validación real del backend.

**Non-Goals:**
- Notificaciones push/en-app de cambio de estado (el spec solo pide verlo al entrar a "Mis postulaciones" — el correo lo maneja el backend).

## Decisions

### Ubicación en FSD
- `entities/postulacion`: modelo, tipos, API.
- `features/postular`: la acción de postular desde el detalle de una convocatoria.
- `features/retirar-postulacion`.
- `pages/mis-postulaciones`.

### Chequeo de perfil completo en el cliente es una optimización de UX, no la autorización real
Antes de mostrar el botón "Postular" habilitado, el cliente consulta si el perfil está completo (mismo dato que ya expone `perfil-voluntario`) y si no, redirige a completarlo. La llamada real a `POST /postulaciones` igual puede fallar por este motivo si el estado del cliente quedó desactualizado.

**Por qué:** evita el viaje de ida y vuelta innecesario cuando ya se sabe de antemano que va a fallar, pero la fuente de verdad de la autorización sigue siendo el backend — el cliente nunca debe asumir que puede saltarse esa validación.

## Riesgos / Trade-offs

- **[Riesgo]** El estado de "perfil completo" en el cliente queda desactualizado si se edita el perfil en otra pestaña → **[Mitigación]** aceptado: el peor caso es un intento de postular que el backend rechaza con un mensaje claro, no una inconsistencia de datos.
