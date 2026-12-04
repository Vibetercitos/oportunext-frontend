# Proposal

## Why

El registro pide consentimiento para tratar datos personales (Ley N.º 29733), pero no había una política de privacidad ni términos publicados y enlazados. Para un lanzamiento público el titular debe informar antes de recoger los datos (art. 18): responsable, finalidades, destinatarios, transferencia internacional, conservación y cómo ejercer los derechos ARCO.

## What Changes

- Páginas públicas `/privacidad` y `/terminos`, enlazadas entre sí, desde el registro y desde el pie de la landing.
- Resumen del consentimiento actualizado (CV, ubicación, flujo transfronterizo, ARCO) y `CONSENT_VERSION` pasa a `2026-12`. El backend debe recibir la misma versión en su variable `CONSENT_VERSION` en el mismo despliegue.
- Responsables del banco de datos: los seis miembros del equipo como personas naturales (`LEGAL_OWNERS`), con la UNMSM como domicilio para notificaciones.

## Pendiente del equipo antes del lanzamiento

- Confirmar los plazos de conservación declarados (30 días tras eliminar la cuenta; 90 días los registros técnicos).
- Inscribir el banco de datos de usuarios en el Registro Nacional de Protección de Datos Personales (ANPD).
- Revisión de los textos por alguien con formación legal.
