# Diseño técnico: onboarding de primer ingreso

## Context

`RequireSession` ya resuelve la sesión, el rol y `needsName`; el login conserva el destino interno solicitado. Los inicios existentes son `BuscarConvocatoriasPage` y `GestorConvocatoriasPage`. El perfil del voluntario ya expone `isComplete` en `GET /perfil`. El editor de convocatorias distingue un borrador confirmado de una publicación confirmada y conserva su navegación actual. No se encontró un registro histórico de visitas al inicio del rol en el backend. Ver la [propuesta](proposal.md) y la [spec](specs/onboarding/spec.md).

## Goals / Non-Goals

**Objetivos:** reutilizar las rutas y formularios existentes; separar el estado persistido de la presentación de la guía; conservar el progreso entre sesiones sin convertir su API en un requisito de navegación.

**Fuera de alcance:** cambiar guardas de acceso, introducir roles nuevos, abrir el registro a empresas o modificar los requisitos del perfil o de publicación.

## Decisions

### 1. Guía no modal en los inicios existentes

Montar un panel compartido de `features/onboarding` dentro de cada página de inicio, después de `RequireSession`. Los destinos siguen usando `ROUTES`; no se altera el retorno del login ni se crea una ruta de onboarding. El panel alterna bienvenida, lista de pasos, confirmación y acceso «Primeros pasos». Abrirlo manualmente mueve el foco al encabezado; cerrarlo lo devuelve al disparador o lleva al encabezado del inicio. Mostrar progreso con texto y anunciar cambios o errores sin bloquear el contenido. Un panel no modal evita cubrir la navegación y funciona sin depender de la posición de los controles.

Restaurar el panel desde `in_progress` en cualquier visita al inicio, sin depender del historial del navegador. `dismissed` conserva el acceso compacto y solo se reanuda manualmente. Driver.js carga bajo demanda en escritorio y solo resalta un control con fondo tenue e interacción de página habilitada. Se activa con «Empezar» en la bienvenida o con «Muéstrame dónde» en el paso actual; volver, retomar o avanzar a otro paso no lo abre por sí solo. En móvil, la instrucción se presenta en línea. La ayuda y su cierre no se persisten ni son criterios de completitud.

### 2. Backend como fuente de verdad por cuenta y rol

Proponer `GET /onboarding/me` para consultar el estado y `POST /onboarding/me/actions` para aplicar una acción y devolver el estado confirmado. El backend resuelve cuenta, rol y organización desde la sesión: no acepta identificadores de otra cuenta ni usuarios fuera del alcance. Persistir un registro único por cuenta y rol; en el recorrido de gestor conservar el ámbito de la organización activa para no trasladar progreso entre organizaciones. La UI conserva solo apertura del panel, navegación de ida y vuelta y operación en curso. No usar `localStorage` para determinar primer ingreso o progreso.

La respuesta distingue `not_started`, `in_progress`, `dismissed` y `completed`, con estado por paso (`pending`, `completed` u `omitted` cuando corresponde). La primera bienvenida automática se reserva con una acción atómica `claim_welcome` desde el inicio del rol; esta marca es independiente del inicio del recorrido. Desde entonces la persona puede abrir la guía manualmente aunque no haya respondido a la bienvenida. Las cuentas anteriores a la activación quedan con acceso manual, sin inferir visitas históricas ni recibir una bienvenida tardía. «Ahora no» no borra pasos: solo cambia la presentación futura. Las acciones de progreso son idempotentes y no deshacen avances ya confirmados desde otra pestaña. Los errores se manejan solo en el panel, con reintento y sin simular éxito.

### 3. Confirmación de pasos sin duplicar acciones de negocio

- **Voluntario:** al iniciar o retomar, el backend concilia el paso de perfil con la misma fuente de completitud que usa `GET /perfil`. La vista de lectura indica cuando el perfil está incompleto y explica cómo ver y completar los datos en «Editar perfil». Volver a «Descubrir» tras guardar el perfil refresca el estado. La acción «Explorar convocatorias» enfoca la búsqueda; usar directamente el buscador durante ese paso también registra `explore`. No depende de que existan resultados.
- **Gestor:** «Revisar perfil» enlaza a «Mi organización» y ofrece un regreso a la guía. Al regresar, «Marcar como revisado» registra la confirmación; «Omitir» registra una omisión sin escribir en el perfil. Para la convocatoria, el backend consulta si la organización tiene algún borrador o convocatoria publicada a través de una consulta de existencia; no se infiere del primer lote de la lista. Si ya existe, la guía enlaza a «Mis convocatorias»; si no, enlaza al editor existente. Tras guardar o publicar, el regreso al inicio refresca el progreso sin reenviar el formulario. El borrador conserva su transición al editor del borrador ya guardado.
- **Finalización:** conciliar los hitos al iniciar, retomar y volver al inicio con el recorrido en curso; registrar de forma atómica los pasos confirmados y la finalización. Mostrar la confirmación pendiente al resolver el último paso o volver al inicio. Tras pulsar «Continuar», el panel desaparece, incluso si cambian los datos del perfil o de la convocatoria más adelante.

### 4. Integración y límites de módulos

El [contrato de integración del cambio hermano](../../../../../oportunext-backend/openspec/changes/archive/2026-12-03-add-onboarding-primer-ingreso/design.md#2-contrato-de-integración) es la referencia para las acciones, los estados y los ejemplos de respuesta de la SPA y MSW. Mantener la persistencia y las reglas de onboarding detrás de sus propios casos de uso y consultar identidad, perfil y convocatorias mediante contratos de lectura, sin acceder a tablas ajenas desde el controlador. En el frontend, centralizar cliente, modelo y panel en `features/onboarding`, con API pública en `index.ts`; las páginas conservan su navegación y no se importan entre sí. Verificar ambos cambios contra la API real antes de activar el panel.

## Risks / Trade-offs

- **Pestañas simultáneas o cambio de cuenta** → reserva atómica y acciones idempotentes en servidor; cancelar o ignorar respuestas de otra sesión en el cliente.
- **Estado desconocido o backend no disponible** → no asumir primer ingreso ni bloquear la pantalla; ofrecer reintento si la función está habilitada. Una pérdida de respuesta tras reservar la bienvenida no dispara una segunda apertura: permanece el acceso manual.
- **Fallos después de guardar el perfil o un borrador** → reintentar solo la consulta o acción de onboarding; no reenviar los formularios de negocio.

## Migration Plan

1. Entregar primero el cambio hermano del backend y su migración aditiva; configurar allí el corte de activación para distinguir las cuentas nuevas de las preexistentes.
2. Desplegar la SPA con el panel desactivable por configuración de despliegue. Validar ambos roles contra el backend y habilitarlo tras confirmar el contrato y el tratamiento de cuentas anteriores al corte.
3. Si hay que revertir, desactivar el panel sin revertir la migración ni borrar avance; las rutas y los formularios siguen siendo los mismos.

En el backend, `ONBOARDING_WELCOME_FROM` es una fecha y hora UTC ISO 8601 (por ejemplo, `2026-12-01T00:00:00Z`). Si se deja vacía, el acceso es siempre manual. En el frontend, `VITE_ONBOARDING_ENABLED` es una variable **de compilación**: usar `false` u omitirla en el primer despliegue; una vez verificados ambos roles en el entorno de prueba, recompilar con `true` para habilitar la guía. En Railway, definirla como variable del servicio frontend para que llegue al `ARG` del `Dockerfile`. Para desactivarla, recompilar con `false`; no ejecutar `migration:revert`.
