# MVP 1 — Alcance y flujos

**OportuNext (Plataforma de Voluntariados)** · Taller de Aplicaciones Sociales · UNMSM · Grupo 4
Versión 1.3 · 12/10/2026 · **Estado: propuesta para revisión del equipo**

Este documento define **qué incluye** el primer MVP, **qué flujos** se presentan y es la fuente de verdad funcional del MVP 1.

> El MVP 1 **no incluye** el Matching IA, la ingesta (scraper) de convocatorias ni las métricas para el administrador. **Sí incluye** la ubicación con geocodificación y mapas, y las **denuncias de convocatorias** en lugar de la moderación previa.

---

## 1. Objetivo

Validar que **centralizar las convocatorias** en un solo lugar funciona mejor que buscarlas en redes sociales, tanto para los voluntarios como para las organizaciones:

- El voluntario encuentra oportunidades **por lo que más pesa en su decisión**: área, modalidad, horario y **dónde queda** (en su ciudad o cerca de él).
- La organización publica, recibe y responde a sus postulantes en un solo canal.

## 2. Roles

| Rol | ¿Participa? | Qué hace en el MVP 1 |
|---|---|---|
| **Voluntario** | Sí | Se registra, arma su perfil, busca por filtros y ubicación, ve el mapa, postula, sigue sus postulaciones y denuncia convocatorias sospechosas |
| **Gestor de organización** | Sí, solo de **organizaciones piloto** | Publica convocatorias con su ubicación y revisa postulantes |
| **Administrador** | Sí | Da de alta organizaciones piloto y gestores; desde un **panel de administración** ve y gestiona organizaciones, convocatorias y usuarios, y revisa las denuncias |

## 3. Alcance funcional

### 3.1 Funcionalidades incluidas

| # | Funcionalidad | Requerimiento | Qué incluye |
|---|---|---|---|
| F1 | Registro e inicio de sesión | Base | Registro de voluntarios con consentimiento de datos; inicio de sesión para los 3 roles; interfaz y menú según el rol |
| F2 | Perfil del voluntario | RF-01 | Habilidades, intereses, experiencia, disponibilidad horaria, modalidad preferida, **ubicación aproximada** (departamento, provincia y distrito) y CV en PDF opcional |
| F3 | Publicación de convocatorias | RF-06 | El gestor registra título, descripción, requisitos, área, modalidad, horario, fechas, cupos, perfil buscado y **ubicación** (dirección geocodificada y confirmada en el mapa). La convocatoria se publica **al instante** |
| F4 | **Denuncias de convocatorias** | RF-10 (parcial) | El voluntario denuncia una convocatoria indicando un motivo; el administrador revisa la denuncia y la **desestima** o **da de baja** la convocatoria |
| F5 | Búsqueda y filtros | RF-02 | Búsqueda por texto y filtros por área, modalidad, horario y fecha |
| F6 | **Filtro por ubicación** | RF-02 | Filtrar por **departamento, provincia y distrito** (por ejemplo, "Lima" o "Cusco"), con la opción de incluir las convocatorias virtuales |
| F7 | **Cerca de mí** | RF-02 | Ordenar las convocatorias por distancia dentro de un radio (5, 10, 25 o 50 km), mostrando los km de cada una |
| F8 | **Mapa de convocatorias** | RF-02 | Ver los resultados de la búsqueda como marcadores en un mapa; al tocar uno, se ve el resumen de la convocatoria |
| F9 | Detalle de convocatoria | RF-02 | Toda la información de la convocatoria, su ubicación en el mapa, la distancia al voluntario y la opción de denunciarla |
| F10 | Postulación | RF-04 | Postular con los datos del perfil; sin postulaciones duplicadas |
| F11 | Seguimiento de postulaciones | RF-05 | "Mis postulaciones" con su estado; el voluntario puede retirar una postulación |
| F12 | Revisión de postulantes | RF-07 | El gestor ve el perfil y el CV **solo** de quienes postularon a sus convocatorias, y cambia el estado de cada postulación |
| F13 | Notificaciones | RF-08 (parcial) | Un correo al voluntario cada vez que cambia el estado de su postulación |
| F14 | **Panel de administración** | RF-10 (ampliado) | El administrador ve y gestiona, en una vista aparte, las organizaciones, las convocatorias y los usuarios: activa o desactiva una organización o un usuario, y puede dar de baja una convocatoria directamente, sin esperar una denuncia |

### 3.2 Ubicación: geocodificación y mapas (ADR-015)

**Para qué sirve:** que el voluntario encuentre convocatorias **en su ciudad** o **cerca de él**, algo clave para la presencialidad y el tiempo de traslado.

| Aspecto | Cómo funciona en el MVP 1 |
|---|---|
| Ubicación de la convocatoria | El gestor escribe la dirección. El sistema la **geocodifica** (dirección → coordenadas) y la muestra en el mapa; el gestor confirma o mueve el marcador antes de publicarla |
| División territorial | Departamento, provincia y distrito según el ubigeo del INEI, cargado como dato de referencia |
| Filtro por lugar | El voluntario elige departamento, y opcionalmente provincia y distrito |
| "Cerca de mí" | Punto de referencia: la ubicación actual del navegador (con permiso del voluntario) o, si no la comparte, el distrito de su perfil. Se calcula la distancia a cada convocatoria presencial o híbrida |
| Convocatorias virtuales | No tienen ubicación. Aparecen en los filtros por lugar solo si el voluntario marca "incluir virtuales" |
| Mapa | Los resultados se ven como marcadores; la vista de lista y la de mapa muestran los mismos resultados y filtros |
| Privacidad | La ubicación exacta del navegador **solo se usa para la búsqueda y no se guarda**. El perfil guarda únicamente la ubicación aproximada (distrito) |

### 3.3 Denuncias de convocatorias (ADR-016)

**Para qué sirve:** reemplaza la moderación previa. Las convocatorias se publican sin esperar aprobación, y la comunidad avisa cuando algo no está bien.

| Aspecto | Cómo funciona en el MVP 1 |
|---|---|
| Quién denuncia | Cualquier voluntario con sesión iniciada, desde el detalle de la convocatoria |
| Motivos | Información falsa o engañosa, cobro de dinero al voluntario, contenido inapropiado, convocatoria ya no vigente y otro (con un comentario) |
| Límite | Un voluntario puede denunciar una misma convocatoria **una sola vez** |
| Revisión | El administrador ve las denuncias pendientes, agrupadas por convocatoria y con sus motivos |
| Resolución | **Desestimar:** la convocatoria sigue publicada. **Dar de baja:** la convocatoria deja de ser visible y el gestor ve el motivo |
| Sin ocultamiento automático | Una convocatoria denunciada sigue visible, tenga las denuncias que tenga, hasta que el administrador la resuelva |
| Privacidad | El gestor no ve quién denunció su convocatoria |

### 3.4 Panel de administración

**Para qué sirve:** darle al administrador una vista única de todo lo que ya existe en la plataforma (organizaciones, convocatorias, usuarios), para poder actuar sobre casos puntuales. **No es moderación previa**: las convocatorias se siguen publicando al instante (F3); esto es gestión posterior, igual que las denuncias.

| Sección | Qué puede hacer el administrador |
|---|---|
| Organizaciones | Ver la lista de organizaciones piloto (con sus gestores) y su estado; **activar o desactivar** una organización. Una organización desactivada: sus gestores no pueden publicar ni iniciar sesión, y sus convocatorias publicadas dejan de ser visibles |
| Convocatorias | Ver todas las convocatorias (de cualquier estado) con su organización, estado y denuncias asociadas; **dar de baja** una convocatoria directamente, sin que exista una denuncia previa — queda registrado que fue iniciativa del administrador, no una denuncia resuelta |
| Usuarios | Ver la lista de voluntarios y gestores con su estado; **activar o desactivar** una cuenta. Una cuenta desactivada no puede iniciar sesión |
| Denuncias | Igual que en F4 — esta sección vive dentro del mismo panel, no aparte |

| Aspecto | Cómo funciona en el MVP 1 |
|---|---|
| Quién accede | Solo el rol Administrador |
| Alcance | Las acciones son directas e inmediatas (no hay un flujo de aprobación de varios pasos) |
| Trazabilidad | Cada activación/desactivación/baja queda registrada con quién la hizo y cuándo (propuesta: mismo mecanismo de auditoría que ya existe para el acceso a CVs) |
| Reversibilidad | Activar/desactivar es reversible (el administrador puede revertirlo); dar de baja una convocatoria usa el mismo estado y las mismas reglas que ya existen para las denuncias confirmadas |

### 3.5 Reglas de negocio

- Solo las convocatorias **publicadas y vigentes** aparecen en la búsqueda, el mapa y "cerca de mí".
- Una convocatoria dada de baja o vencida no es visible para los voluntarios. Las denuncias, por sí solas, no la ocultan.
- Un voluntario solo puede postular una vez a cada convocatoria y necesita su perfil completo para hacerlo.
- Un voluntario solo puede denunciar una vez cada convocatoria.
- Un gestor solo ve postulantes y CVs de las convocatorias de **su** organización.
- Cada cambio de estado de una postulación genera **un solo** correo, aunque el envío se reintente.
- Toda la autorización la hace el backend; la interfaz solo oculta lo que el rol no puede hacer.
- Solo el administrador puede activar/desactivar organizaciones y usuarios, o dar de baja una convocatoria sin que medie una denuncia.
- Una organización desactivada no puede publicar convocatorias nuevas ni sus gestores iniciar sesión; sus convocatorias publicadas dejan de ser visibles mientras esté desactivada.
- Una cuenta de usuario (voluntario o gestor) desactivada no puede iniciar sesión.

### 3.6 Estados

**Convocatoria**

```
borrador ──► publicada ──► cerrada / vencida
                 │
                 └──► dada de baja (denuncia confirmada o baja directa; el gestor ve el motivo)
```

**Denuncia**

```
pendiente ──► desestimada
         └──► confirmada (la convocatoria se da de baja)
```

**Postulación**

```
enviada ──► en revisión ──► aceptada
   │             │      └──► rechazada
   └─────────────┴──► retirada (por el voluntario)
```

**Organización / Usuario**

```
activa/o ──► desactivada/o ──► activa/o
```

### 3.7 Pantallas

| Pantalla | Rol | Funcionalidades |
|---|---|---|
| Registro / Inicio de sesión | Todos | F1 |
| Mi perfil | Voluntario | F2 |
| Buscar convocatorias (lista y mapa) | Voluntario | F5, F6, F7, F8 |
| Detalle de convocatoria | Voluntario | F9, F10, F4 (denunciar) |
| Mis postulaciones | Voluntario | F11 |
| Mis convocatorias / Nueva convocatoria | Gestor | F3 |
| Postulantes de una convocatoria | Gestor | F12 |
| Panel de administración (organizaciones · convocatorias · usuarios · denuncias) | Administrador | F14, F4 (revisar y resolver denuncias), alta de organizaciones y gestores |

### 3.8 Fuera del alcance del MVP 1

| Queda fuera | Cuándo |
|---|---|
| **Matching IA**: recomendaciones con puntaje, razones y advertencias, y Langfuse | MVP 2 |
| **Ingesta de convocatorias (scraper)**, automática o asistida | Entrega posterior |
| **Moderación previa** de convocatorias (aprobar antes de publicar) | Reemplazada por las denuncias **y** por la baja directa del administrador desde el panel (F14) — en ambos casos la convocatoria ya se publicó al instante, nunca espera aprobación |
| Flujo de aprobación de varios pasos para activar/desactivar organizaciones o usuarios | El panel de administración (F14) actúa directo, sin solicitudes intermedias |
| **Indicadores y métricas** para el administrador | Entrega posterior |
| Integración con LinkedIn | Entrega posterior |
| Registro abierto de organizaciones (autogestión completa) | Entrega posterior |
| Avisos de convocatorias nuevas cercanas o relevantes | Entrega posterior |

---

## 4. Flujos contemplados

### 4.1 Flujo de punta a punta (guion de la demo)

Cuenta la historia completa en el orden en que ocurre:

| Paso | Rol | Acción | Resultado |
|---|---|---|---|
| 1 | Administrador | Da de alta una organización piloto y su gestor | El gestor puede iniciar sesión |
| 2 | Gestor | Publica una convocatoria presencial en Cusco: escribe la dirección y confirma el marcador en el mapa | Queda *publicada* y visible al instante |
| 3 | Voluntario | Se registra, acepta el consentimiento y completa su perfil (distrito y CV) | Perfil completo |
| 4 | Voluntario | Filtra por **departamento: Cusco** y por área | Ve la convocatoria en la lista |
| 5 | Voluntario | Activa **"cerca de mí"** y cambia a la **vista de mapa** | Ve las convocatorias ordenadas por distancia y en el mapa |
| 6 | Voluntario | Abre el detalle y **postula** | Postulación *enviada*; aparece en "Mis postulaciones" |
| 7 | Gestor | Revisa al postulante (perfil y CV) y cambia el estado a *en revisión* y luego a *aceptada* | El voluntario recibe un correo por cada cambio |
| 8 | Voluntario | Abre "Mis postulaciones" | Ve el estado *aceptada* |
| 9 | Voluntario | Encuentra otra convocatoria que pide dinero y la **denuncia** por "cobro de dinero al voluntario" | Denuncia *pendiente* |
| 10 | Administrador | Revisa la denuncia y **da de baja** la convocatoria | Deja de aparecer en la búsqueda y en el mapa; su gestor ve el motivo |

### 4.2 Flujos del voluntario

**V1. Registro y perfil**
1. Se registra con correo y contraseña.
2. Acepta el consentimiento de tratamiento de datos.
3. Completa su perfil: habilidades, intereses, experiencia, disponibilidad, modalidad y ubicación aproximada (departamento, provincia y distrito).
4. Sube su CV en PDF (opcional).
5. El sistema marca el perfil como completo.

**V2. Buscar convocatorias por filtros y ubicación**
1. Abre "Buscar convocatorias": ve las vigentes, de la más reciente a la más antigua.
2. Escribe un texto y aplica filtros de área, modalidad, horario y fecha.
3. Elige un lugar: departamento, y opcionalmente provincia y distrito (por ejemplo, Lima o Cusco).
4. Decide si incluye las convocatorias virtuales.

**V3. Ver qué convocatorias le quedan cerca**
1. Activa "cerca de mí".
2. El navegador pide permiso de ubicación:
   - **Si lo acepta:** se usa su ubicación actual, que no se guarda.
   - **Si no:** se usa el distrito de su perfil.
3. Elige un radio de 5, 10, 25 o 50 km.
4. Ve las convocatorias ordenadas por distancia, con los km de cada una.

**V4. Ver convocatorias en el mapa**
1. Cambia de la vista de lista a la de mapa; se mantienen los filtros.
2. Ve cada convocatoria como un marcador.
3. Toca un marcador y ve el resumen, con un enlace al detalle.

**V5. Postular**
1. Abre el detalle: información completa, ubicación en el mapa y distancia.
2. Pulsa "Postular" y confirma.
3. La postulación queda *enviada* y aparece en "Mis postulaciones".

**V6. Seguir y retirar postulaciones**
1. Abre "Mis postulaciones" y ve el estado de cada una.
2. Recibe un correo cada vez que cambia un estado.
3. Si ya no le interesa, retira una postulación *enviada* o *en revisión*.

**V7. Denunciar una convocatoria**
1. En el detalle de una convocatoria, pulsa "Denunciar".
2. Elige un motivo y, si quiere, agrega un comentario.
3. Confirma: la denuncia queda *pendiente* y el voluntario ve que ya la denunció.

### 4.3 Flujos del gestor de organización piloto

**G1. Publicar una convocatoria**
1. Inicia sesión y abre "Nueva convocatoria".
2. Completa los datos: título, descripción, requisitos, área, modalidad, horario, fechas, cupos y perfil buscado.
3. Si es presencial o híbrida, escribe la dirección. El sistema la ubica en el mapa y el gestor confirma o ajusta el marcador.
4. La publica: queda visible para los voluntarios al instante.

**G2. Revisar postulantes**
1. Abre "Mis convocatorias" y elige una publicada.
2. Ve la lista de postulantes con su perfil y su CV.
3. Cambia el estado de cada postulación: *en revisión*, *aceptada* o *rechazada*.
4. El voluntario recibe un correo con cada cambio.

**G3. Ver una convocatoria dada de baja**
1. En "Mis convocatorias" ve que una convocatoria fue *dada de baja*.
2. Ve el motivo indicado por el administrador.

### 4.4 Flujos del administrador

**A1. Dar de alta una organización piloto**
1. Registra la organización piloto.
2. Crea la cuenta de su gestor.

**A2. Revisar denuncias**
1. Abre el panel de administración, sección "Denuncias": ve las convocatorias con denuncias pendientes, con la cantidad y los motivos.
2. Abre una convocatoria denunciada y revisa su contenido.
3. Decide:
   - **Desestimar:** la convocatoria sigue publicada.
   - **Dar de baja:** la convocatoria deja de ser visible; indica el motivo, que verá el gestor.

**A3. Gestionar organizaciones**
1. Abre el panel de administración, sección "Organizaciones": ve la lista con su estado y sus gestores.
2. Activa o desactiva una organización.
3. Si la desactiva: sus gestores dejan de poder iniciar sesión y sus convocatorias publicadas dejan de ser visibles mientras dure la desactivación.

**A4. Gestionar convocatorias**
1. Abre el panel de administración, sección "Convocatorias": ve todas, de cualquier estado, con su organización y sus denuncias si tiene.
2. Elige una y la da de baja directamente, sin que exista una denuncia previa.
3. Indica el motivo; el gestor lo ve igual que si viniera de una denuncia confirmada.

**A5. Gestionar usuarios**
1. Abre el panel de administración, sección "Usuarios": ve voluntarios y gestores con su estado.
2. Activa o desactiva una cuenta.
3. Si la desactiva: ese usuario no puede volver a iniciar sesión hasta que el administrador la reactive.

### 4.5 Casos alternativos

Son cortos y demuestran las reglas de negocio, la seguridad, las denuncias y la ubicación.

| Caso | Qué pasa |
|---|---|
| Convocatoria dada de baja | Desaparece de la búsqueda, del mapa y de "cerca de mí"; el gestor ve el motivo |
| Denuncia desestimada | La convocatoria sigue publicada sin cambios |
| Varias denuncias pendientes | La convocatoria sigue visible hasta que el administrador la resuelva; las denuncias no la ocultan |
| Denuncia repetida | El voluntario intenta denunciar dos veces la misma convocatoria y el sistema lo impide |
| Convocatoria vencida | Al pasar su fecha de cierre, sale de la búsqueda, del mapa y de "cerca de mí" |
| Postulación duplicada | El voluntario intenta postular dos veces y el sistema lo impide |
| Perfil incompleto | El voluntario no puede postular hasta completar su perfil |
| CV no autorizado | Un gestor intenta ver el CV de alguien que no postuló a sus convocatorias → acceso denegado y auditado |
| Sin permiso de ubicación | "Cerca de mí" usa el distrito del perfil en lugar de la ubicación del navegador |
| Dirección no encontrada | El gestor ubica la convocatoria moviendo el marcador en el mapa; la publicación no se bloquea |
| Convocatoria virtual | No aparece en el mapa; en los filtros por lugar se muestra solo si se marca "incluir virtuales" |
| Interfaz por rol | Cada rol ve solo su menú y sus acciones; por ejemplo, el voluntario no ve el panel de administración |
| Organización desactivada | Sus gestores no pueden iniciar sesión; sus convocatorias publicadas dejan de aparecer en la búsqueda, el mapa y "cerca de mí" mientras esté desactivada |
| Usuario desactivado | No puede iniciar sesión hasta que el administrador lo reactive |
| Convocatoria dada de baja sin denuncia | El gestor ve el motivo indicado por el administrador, igual que si viniera de una denuncia confirmada |

---

## 5. Criterios de aceptación

Cada funcionalidad se especifica en OpenSpec (ADR-012) y sus escenarios se traducen en pruebas.

**Ubicación**
- **WHEN** el voluntario filtra por departamento "Cusco" **THEN** solo ve convocatorias presenciales o híbridas ubicadas en Cusco, más las virtuales si marcó "incluir virtuales".
- **WHEN** activa "cerca de mí" con un radio de 10 km **THEN** ve solo las convocatorias a 10 km o menos, ordenadas de la más cercana a la más lejana y con su distancia.
- **WHEN** no da permiso de ubicación **THEN** el punto de referencia es el distrito de su perfil.
- **WHEN** cambia a la vista de mapa **THEN** ve los mismos resultados que en la lista, como marcadores.
- **WHEN** el gestor escribe una dirección **THEN** el sistema muestra su ubicación en el mapa y le permite ajustarla antes de publicar.

**Búsqueda y publicación**
- **WHEN** el gestor publica una convocatoria **THEN** queda visible para los voluntarios al instante.
- **WHEN** el voluntario busca sin filtros **THEN** ve las convocatorias publicadas y vigentes, de la más reciente a la más antigua.
- **WHEN** combina filtros **THEN** solo ve las convocatorias que cumplen todos.

**Denuncias**
- **WHEN** un voluntario denuncia una convocatoria con un motivo **THEN** la denuncia queda *pendiente* y aparece en la bandeja del administrador.
- **WHEN** intenta denunciar dos veces la misma convocatoria **THEN** el sistema lo impide.
- **WHEN** el administrador da de baja una convocatoria **THEN** deja de aparecer en la búsqueda, el mapa y "cerca de mí", y su gestor ve el motivo.
- **WHEN** el administrador desestima una denuncia **THEN** la convocatoria sigue publicada.
- **WHEN** una convocatoria acumula 3 o más denuncias pendientes **THEN** sigue visible hasta que el administrador la resuelva.

**Postulación y seguimiento**
- **WHEN** un voluntario con el perfil completo postula **THEN** la postulación queda *enviada* y aparece en "Mis postulaciones".
- **WHEN** intenta postular dos veces a la misma convocatoria **THEN** el sistema lo impide.
- **WHEN** el gestor cambia el estado **THEN** el voluntario recibe un solo correo por ese cambio, aunque el envío se reintente.

**Privacidad**
- **WHEN** un gestor intenta ver el CV de un voluntario que no postuló a sus convocatorias **THEN** el acceso se deniega y queda auditado.
- **WHEN** un gestor ve una convocatoria suya dada de baja **THEN** ve el motivo, pero no quién la denunció.

**Panel de administración**
- **WHEN** el administrador desactiva una organización **THEN** sus gestores no pueden iniciar sesión y sus convocatorias publicadas dejan de ser visibles en la búsqueda, el mapa y "cerca de mí".
- **WHEN** el administrador reactiva una organización **THEN** sus gestores vuelven a poder iniciar sesión y sus convocatorias publicadas vuelven a ser visibles.
- **WHEN** el administrador da de baja una convocatoria sin que exista una denuncia **THEN** deja de ser visible igual que si la baja viniera de una denuncia confirmada, y el gestor ve el motivo.
- **WHEN** el administrador desactiva un usuario **THEN** ese usuario no puede iniciar sesión hasta ser reactivado.
- **WHEN** un rol distinto de Administrador intenta acceder al panel de administración **THEN** el backend deniega el acceso.

---

## 6. Impacto en la arquitectura

| Elemento | En el MVP 1 |
|---|---|
| SPA React + Vite (FSD) | Completa para los 3 roles, con vista de lista y vista de mapa |
| API NestJS hexagonal | Módulos Identidad, Perfiles, Convocatorias, Postulaciones y Moderación. Identidad incluye la activación/desactivación de organizaciones y usuarios por el administrador; Moderación gestiona las **denuncias** y las bajas directas de convocatorias por el administrador. Sin módulos Métricas ni Matching IA |
| Servicio de mapas | **Sí**: geocodificación de direcciones (desde la API) y visualización del mapa (desde la SPA), detrás de un puerto para poder cambiar de proveedor |
| PostgreSQL | Búsqueda full-text (ADR-009) más coordenadas y consultas por distancia |
| Worker BullMQ y Redis | Solo la cola de notificaciones |
| AWS S3 | CVs |
| Proveedor de correo | Sí |
| Proveedor LLM y Langfuse | No (MVP 2) |

**Decisiones técnicas pendientes** (se registrarán en el ADR-015 al tomarlas)

- **Proveedor de mapas** (geocodificación y teselas): por ejemplo Google Maps Platform, Mapbox u OpenStreetMap. Se elige por costo, cuota gratuita y calidad de las direcciones en Perú.
- **Cálculo de distancias en PostgreSQL:** con la extensión PostGIS o con `cube` y `earthdistance`. Depende de lo que soporte el PostgreSQL de Railway.
