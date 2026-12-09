# Design

## Estructura y datos

Las páginas viven en `pages/metricas-gestor` y `pages/metricas-admin`; se comparte un widget de presentación solo si ambas pantallas lo necesitan de verdad. El cliente API y la validación Zod de respuestas pueden extraerse a `entities/metricas` porque sirven a las dos páginas. Las rutas quedan protegidas por rol; el backend comprueba el alcance de nuevo.

El frontend envía `from` y `to` como fechas `YYYY-MM-DD`, con últimos 30 días por defecto en `America/Lima`. El backend devuelve conteos, tasas, numeradores, denominadores, `calculatedAt` y `availableFrom`. La UI no recalcula tasas a partir de porcentajes redondeados. Un denominador cero se muestra «Sin datos». Para cobertura anterior a `availableFrom`, muestra «Aún no se medía» y no dibuja una línea de cero.

## Paneles

| Sección | Gestor | Administrador |
|---|---|---|
| Difusión | Vistas y visitantes únicos estimados de sus convocatorias | Totales nativos y externos, con desglose por organización para nativas |
| Postulaciones | Enviadas en el rango y estado actual de esa cohorte | Totales y desglose por organización |
| Aceptación | Aceptadas / resueltas, con ambos valores visibles | Igual, global y por organización |
| Perfiles demandados | No se muestra: contar las causas y habilidades que el propio gestor pidió no le aporta información | No se muestra |
| Tasa de retiro | Retiradas actuales / enviadas de la cohorte | Igual, global y por organización |
| Matching | Impresiones → clics → postulaciones atribuidas → aceptaciones de esas postulaciones | Igual, global y por organización |
| Externas | No aplica a una organización gestora | Vistas, visitantes únicos estimados y salidas al sitio oficial en tarjeta separada |

La interfaz debe decir que la tasa de aceptación y la tasa de retiro se basan en el **estado actual** de las postulaciones creadas en el rango; un periodo pasado puede cambiar después. «Visitantes únicos» se etiqueta como estimación por navegador de 30 días. Los desgloses de características de voluntarios con menos de cinco personas no se muestran. La sección «Perfiles demandados» se retiró del panel: solo repetía las causas y habilidades que el gestor pidió en sus propias convocatorias.

## Captura de detalle y salida externa

Tras el estado `ready` y el render del detalle, se envía una confirmación con `eventId` UUID. Una apertura nueva, incluida recarga, genera un UUID nuevo; reintentar el mismo envío conserva el UUID para que el backend no duplique. Los estados de carga, error, oportunidad no disponible y precarga no envían vista. El navegador genera un identificador aleatorio con `crypto.randomUUID()`, lo guarda localmente durante 30 días desde su creación y lo envía con el evento. No se deriva de IP, cuenta ni otros datos personales; el backend solo conserva una clave derivada.

Al pulsar el enlace oficial de una oportunidad externa, la interfaz envía un evento con `eventId` y abre el destino aunque la petición de medición falle. No simula una postulación interna.

## Recorrido recomendado

La tarjeta recomendada ya tiene un ID de recomendación y registra el primer clic. Al abrirla, pasa ese ID al detalle como estado de navegación de la ruta, sin guardarlo para visitas futuras ni anexarlo a enlaces compartidos. Solo si el clic quedó registrado se conserva ese estado para la postulación; si falla la medición, se abre el detalle igualmente y la postulación se envía como `direct`. Al salir del detalle y regresar por búsqueda, el estado de recomendación no se arrastra. `POST /opportunities/:id/applications` envía `source: recommendation` y `recommendationId` únicamente en ese recorrido. El backend comprueba dueño, oportunidad y clic.

## Contrato visual

Cada tarjeta con tasa muestra etiqueta, valor, numerador y denominador. Los gráficos o tablas usan el intervalo devuelto por el backend. El panel no coloca métricas externas en el embudo de postulaciones. Cuando una familia de eventos aún no tiene cobertura en el rango, muestra el inicio de medición. El estado de carga y error preserva el rango elegido y permite reintentar.

## Parámetros operativos

El backend conserva vistas y salidas 12 meses y acepta hasta 90 días por consulta dentro de ese historial. La UI ofrece ese máximo, abre en los últimos 30 días y muestra `availableFrom` desde la migración de captura. En rangos de más de 30 días advierte que un navegador puede contarse dos veces al rotar su identificador.
