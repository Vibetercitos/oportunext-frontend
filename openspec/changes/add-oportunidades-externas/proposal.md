# Propuesta: mostrar oportunidades externas

## Why

El backend incorpora oportunidades de fuentes oficiales (DAAD, Erasmus Mundus, PRONABEC) según [ADR-023](https://github.com/Vibetercitos/oportunext-arquitectura/pull/1), con tipo y origen. La SPA debe mostrarlas sin hacer creer que se postula en oXtunity y permitir filtrar por tipo. Cambio hermano: [`add-oportunidades-externas` del backend](https://github.com/Vibetercitos/oportunext-backend/pull/30).

## What Changes

- Tarjetas: etiqueta de tipo (beca, investigación…) cuando no es voluntariado, la institución cuando no hay organización y el país de destino como lugar.
- Detalle de una oportunidad externa: resumen, cierre, destino, financiamiento, nivel, a quién está dirigida y el botón «Postular en el sitio oficial» (nueva pestaña). Sin postulación ni denuncia en oXtunity.
- Búsqueda: filtro «Tipo de oportunidad» (`type` en la URL y en la API).
- Landing: el texto deja de hablar solo de voluntariados.

## Impact

- Tipos de `entities/convocatoria` (`organization` puede ser nulo); fake MSW de búsqueda.
- Requiere el backend con la migración de ADR-023.
