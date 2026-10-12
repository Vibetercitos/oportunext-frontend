# Requerimientos y ADRs de la Plataforma de Voluntariados (versión 2)

**Documento consolidado para la arquitectura del proyecto**
Taller de Aplicaciones Sociales · UNMSM · Grupo 4 · 11 de octubre de 2026

Esta versión reemplaza al documento del 13/09/2026 ("ADRs - G4.pdf") y alinea requerimientos, drivers, arquitectura, decisiones y trazabilidad con las nuevas tendencias y el nuevo stack.

**Cambios respecto a la versión 1**

- El backend pasa a ser un **monolito modular NestJS con arquitectura hexagonal** (ADR-005).
- El frontend se organiza con **Feature-Sliced Design v2.1** (ADR-006).
- **Se elimina Apache APISIX**: la seguridad se aplica con guards de NestJS (ADR-007).
- El bus de eventos se concreta con **colas BullMQ sobre Redis** y un worker (ADR-008).
- La búsqueda se resuelve con **PostgreSQL full-text** (ADR-009).
- Infraestructura: **Railway, AWS S3 y Docker Compose** (ADR-010).
- Nuevas tendencias: **Langfuse, OpenSpec, Vitest Browser Mode y Claude Code** (ADR-011 a ADR-014).
- Nuevos RNF-09 (Observabilidad) y RNF-10 (Testabilidad); DA-12 redefinido; nuevos DA-13 y DA-14.
- Trazabilidad completa y sección 11 (antes anunciada en el índice, pero ausente).

---

## 1. Alcance y contexto

La plataforma centraliza oportunidades de voluntariado que hoy están dispersas en redes sociales, WhatsApp, ferias y recomendaciones. Su diferencial es el **Matching IA**: en lugar de navegar un catálogo, el voluntario recibe un **ranking con puntaje, razones y advertencias** según su perfil.

El alcance del primer MVP se define en `docs/mvp1-alcance-y-flujos.md`: centraliza las convocatorias publicadas por organizaciones piloto, con denuncias (no moderación previa), búsqueda y postulación. El Matching IA llega en el MVP 2 y la ingesta de convocatorias públicas en una entrega posterior. Después, el sistema evolucionará hacia organizaciones autogestionadas y una integración con LinkedIn con consentimiento.

- **Voluntarios o postulantes:** crean su perfil, exploran recomendaciones y postulan.
- **Gestores de organizaciones:** publican convocatorias y revisan postulantes.
- **Administradores:** validan organizaciones, moderan contenido y revisan métricas.
- **Aliados estratégicos:** ayudan a validar necesidades y a conectar organizaciones.

## 2. Tendencias seleccionadas

| Grupo | Tendencia | Uso |
|---|---|---|
| Techniques | Structured output from LLMs | El Matching IA pide al LLM una respuesta JSON con esquema fijo (puntaje, razones, advertencias). Un validador la verifica antes de mostrarla; si no cumple, no se muestra. El esquema (Zod) se comparte entre backend y frontend. |
| Techniques | Browser-based component testing | Pruebas de componentes React aislados en un navegador real con Vitest Browser Mode (Playwright como proveedor) y MSW para simular la API. Corren en CI en cada pull request. |
| Tools | Claude Code | Asistente de código con IA. Las reglas de arquitectura (hexagonal y FSD) se definen en CLAUDE.md para que el código generado las respete. |
| Tools | OpenSpec | Cada funcionalidad se define como propuesta y spec antes de programarla. Las specs quedan versionadas como documentación viva y sus escenarios se traducen en tests. |
| Platforms | Langfuse | Observabilidad del Matching IA: traza cada paso del pipeline, versiona prompts, evalúa con datasets y registra feedback. Solo en el backend y sin datos personales identificables. Plan gratuito (50 000 unidades al mes). |
| Languages and frameworks | React | Frontend de la plataforma, con interfaces renderizadas según el rol y los permisos del usuario. |

## 3. Stack tecnológico

| Capa | Tecnología | Arquitectura / uso |
|---|---|---|
| Frontend | React + Vite | Feature-Sliced Design v2.1 "pages first" |
| Backend | NestJS | Arquitectura hexagonal en un monolito modular; procesos `api` y `worker` |
| Base de datos | PostgreSQL | Cada módulo es dueño de sus tablas (esquema `public`); búsqueda full-text |
| Caché y colas | Redis | Caché de recomendaciones y colas BullMQ |
| Archivos | AWS S3 | Bucket privado para CVs, con URLs prefirmadas |
| Desarrollo local | Docker Compose | `web`, `api`, `worker`, `postgres`, `redis` |
| Hosting | Railway | Diseño nativo para nube |
| Contratos | Tabla «Contrato de la API» en el `design.md` de cada change + Zod | Backend y frontend en repositorios separados; cada uno valida con Zod según el contrato acordado |

## 4. Requerimientos funcionales

| Código | Nombre | Descripción | Actor |
|---|---|---|---|
| RF-01 | Gestión de perfiles | Permitir que voluntarios creen y actualicen un perfil con habilidades, intereses, experiencia, disponibilidad, modalidad preferida, ubicación aproximada y CV adjunto. | Voluntario |
| RF-02 | Búsqueda de oportunidades | Permitir buscar voluntariados por área, modalidad, ubicación, horario, requisitos, organización y estado de convocatoria. | Voluntario |
| RF-03 | Matching personalizado | Recomendar oportunidades mediante un servicio LLM que devuelve ranking, puntaje, razones y advertencias en JSON estructurado. | Voluntario |
| RF-04 | Postulación | Permitir postular a una convocatoria usando datos del perfil y respuestas específicas solicitadas por la organización. | Voluntario |
| RF-05 | Seguimiento de postulación | Mostrar estados como enviada, en revisión, preseleccionada, aceptada, rechazada o retirada. | Voluntario y gestor |
| RF-06 | Publicación de convocatorias | Permitir que gestores registren convocatorias con requisitos, modalidad, ubicación, fechas, áreas, cupos y perfil buscado. | Gestor |
| RF-07 | Revisión de postulantes | Permitir a gestores revisar perfiles, CVs autorizados y respuestas de postulación. | Gestor |
| RF-08 | Notificaciones | Enviar correos o avisos cuando una postulación cambie de estado o una convocatoria relevante se publique. | Sistema |
| RF-09 | Ingesta controlada | Capturar convocatorias públicas desde redes sociales o enlaces autorizados, normalizarlas y enviarlas a moderación. | Administrador |
| RF-10 | Moderación | Validar organizaciones, revisar oportunidades detectadas y aprobar o rechazar publicaciones. | Administrador |
| RF-11 | Métricas | Mostrar métricas de difusión, postulaciones, aceptación, perfiles demandados, abandono y efectividad del matching. | Gestor y administrador |
| RF-12 | Integración futura LinkedIn | Permitir importar datos de perfil desde LinkedIn con consentimiento explícito del usuario. | Voluntario |

## 5. Requerimientos no funcionales

| Código | Atributo | Requerimiento |
|---|---|---|
| RNF-01 | Rendimiento | Las búsquedas y recomendaciones comunes deben responder con p95 ≤ 2 segundos cuando se usen candidatos ya filtrados. |
| RNF-02 | Seguridad | Todos los endpoints sensibles deben validar identidad, rol, contexto y alcance siguiendo Zero Trust. |
| RNF-03 | Privacidad | Los CVs y datos de perfil solo pueden verse con consentimiento y relación válida de postulación. |
| RNF-04 | Disponibilidad | Los flujos críticos de búsqueda, visualización y postulación deben mantenerse disponibles durante convocatorias activas. |
| RNF-05 | Confiabilidad | Las notificaciones deben ser idempotentes y reintentables ante fallos del proveedor de correo. |
| RNF-06 | Modificabilidad | Los canales de ingesta y proveedores externos deben incorporarse como adaptadores sin modificar reglas de dominio. |
| RNF-07 | Explicabilidad | Cada recomendación del LLM debe incluir razones entendibles y advertencias sobre información faltante o incompatibilidades. |
| RNF-08 | Trazabilidad | El sistema debe registrar cambios de estado, fuentes de convocatorias y versiones de prompts/resultados de matching. |
| RNF-09 | Observabilidad *(nuevo)* | Cada ejecución del Matching IA debe quedar trazada por paso (selección, prompt, LLM, validación y ranking) con su versión de prompt, latencia y costo, sin datos personales identificables. |
| RNF-10 | Testabilidad *(nuevo)* | Los componentes de la interfaz y los casos de uso deben tener pruebas automatizadas que se ejecuten en CI en cada push a `main`; el pipeline falla si alguna falla. |

## 6. Drivers arquitectónicos

| Código | Driver | Tipo | Justificación |
|---|---|---|---|
| DA-01 | Gestionar perfiles estructurados y CV adjunto | Funcional | Base del matching y de la revisión por gestores. |
| DA-02 | Centralizar oportunidades activas | Funcional | Resuelve la dispersión en redes, WhatsApp y recomendaciones. |
| DA-03 | Permitir ingesta controlada de convocatorias | Funcional / restricción | Hace viable el MVP antes de tener organizaciones registradas. |
| DA-04 | Responder rápidamente en búsqueda y postulación | Rendimiento | Evita fricción en la experiencia principal. |
| DA-05 | Mantener trazabilidad y notificar cambios | Confiabilidad / usabilidad | Evita postulaciones sin respuesta y mejora el seguimiento. |
| DA-06 | Medir difusión y efectividad | Analítica | Ayuda a las organizaciones a mejorar sus convocatorias. |
| DA-07 | Proteger datos personales y CVs | Seguridad / privacidad | La plataforma maneja datos sensibles. |
| DA-08 | Evolucionar hacia organizaciones autogestionadas | Modificabilidad | El modelo operativo cambiará con el tiempo. |
| DA-09 | Procesar tareas asíncronas | Disponibilidad / rendimiento | Scraping, notificaciones y métricas no deben bloquear al usuario. |
| DA-10 | Soportar filtros clave | Usabilidad | Horario, ubicación y modalidad influyen en la decisión. |
| DA-11 | Recomendar mediante matching LLM | Funcional / explicabilidad | Diferencia el producto frente a un catálogo tradicional. |
| DA-12 | Adoptar las tendencias seleccionadas *(redefinido)* | Restricción | Alinea la arquitectura con las tendencias elegidas para el curso. |
| DA-13 | Operar en la nube con bajo costo y despliegue simple *(nuevo)* | Restricción / costo | MVP académico sin equipo de operaciones. |
| DA-14 | Verificar y observar la calidad del producto *(nuevo)* | Calidad / mantenibilidad | Specs, pruebas en CI y evaluación del Matching IA sostienen la calidad del código y de las recomendaciones. |

## 7. Escenarios de atributos de calidad

| Atributo | Origen | Estímulo | Artefacto | Entorno | Respuesta | Medida |
|---|---|---|---|---|---|---|
| Rendimiento | Voluntario | Busca por área, modalidad y ubicación | Módulo Convocatorias (PostgreSQL full-text e índices) | Carga normal | Resultados relevantes | p95 ≤ 2 s |
| Rendimiento | Voluntario | Abre su feed de recomendaciones | Matching IA (caché Redis y prefiltro) | Carga normal, ranking en caché | Ranking servido desde caché | p95 ≤ 2 s |
| Privacidad | Gestor | Intenta ver un CV sin postulación asociada | Verificación de la relación en el caso de uso y S3 privado | Operación normal | Acceso denegado y auditado; no se emite URL prefirmada | 100 % de accesos validados |
| Confiabilidad | Módulo Postulaciones | Cambia el estado de una postulación | Worker, cola `notificaciones` | Falla temporal del correo | Reintento con backoff sin duplicados | Máximo 1 notificación efectiva por cambio |
| Explicabilidad | Voluntario | Solicita recomendaciones | StructuredOutputValidator (Zod) | Operación normal | Ranking con razones y advertencias; respuestas inválidas descartadas | 100 % de lo mostrado valida el esquema |
| Seguridad | Usuario interno o externo | Solicita datos fuera de su alcance | Guards de NestJS (JWT y políticas) | Operación normal | Bloqueo y auditoría | 100 % de endpoints sensibles protegidos (privados por defecto) |
| Observabilidad | Equipo | Revisa una recomendación reportada | Langfuse | Operación normal | Traza con pasos, versión de prompt, latencia y costo, sin datos identificables | 100 % de ejecuciones sin caché trazadas |
| Modificabilidad | Equipo | Cambia de proveedor LLM | Puerto `LlmMatchingPort` | Desarrollo | Se agrega un adaptador nuevo | 0 cambios en dominio y casos de uso |
| Testabilidad | Desarrollador | Sube un cambio a `main` | CI: pruebas de casos de uso y e2e, Vitest Browser Mode, Steiger y prueba de arquitectura | Integración continua | El pipeline falla si falla una prueba o una regla | 100 % de los cambios verificados |

## 8. Arquitectura propuesta

### 8.1 Visión general

```
Usuarios (4 roles)
   │ HTTPS
   ▼
SPA React + Vite (FSD) ──── URLs prefirmadas ────► AWS S3 (CVs)
   │ HTTPS/JSON + JWT
   ▼
API NestJS (hexagonal) ──► PostgreSQL · Redis · LLM · Langfuse · Mapas
   │ colas BullMQ (Redis)
   ▼
Worker NestJS ──► PostgreSQL · Correo · Redes sociales
```

- **Aplicación Web (SPA):** React + Vite con Feature-Sliced Design. La interfaz se adapta al rol del usuario.
- **API Backend:** monolito modular NestJS. Cada módulo es un hexágono y la seguridad se aplica con guards globales, sin API Gateway.
- **Worker:** el mismo código NestJS con otro punto de entrada; procesa las colas de ingesta, notificaciones y métricas.
- **Datos:** PostgreSQL (cada módulo es dueño de sus tablas), Redis (colas) y AWS S3 (CVs).
- **Sistemas externos:**
  - Proveedor LLM con salida estructurada y Langfuse Cloud.
  - Proveedor de correo, servicio de mapas y redes sociales.
  - LinkedIn, como integración futura.

### 8.2 Backend: arquitectura hexagonal (ADR-005)

| Módulo | Responsabilidad | Puertos de salida principales |
|---|---|---|
| Identidad | Registro, login, JWT, roles | Repositorio de usuarios |
| Perfiles | Perfil estructurado, consentimientos, CV | Repositorio, almacenamiento de archivos (S3), LinkedIn (futuro) |
| Convocatorias | Convocatorias, vigencia, búsqueda full-text | Repositorio y búsqueda, geocodificación, cola de eventos |
| Matching IA | Recomendaciones explicables | `PerfilPort`, `CandidatasPort`, `LlmMatchingPort`, `PromptRegistryPort`, `TracingPort`, `RecomendacionesCachePort`, `RecomendacionesRepositoryPort` |
| Postulaciones | Postulaciones y estados | Repositorio, cola de notificaciones |
| Moderación | Denuncias de convocatorias y baja directa por el administrador (ADR-016) | Repositorio, puerto público de Convocatorias |
| Métricas | Reportes agregados | Consultas SQL directas (CQS) |

**Reglas del backend:**

- `domain/` no depende de nada; `application/` solo de `domain/`; `infrastructure/` implementa los puertos.
- `domain/` y `application/` no importan `@nestjs/*`, ORM ni SDKs.
- Los módulos se comunican por puertos públicos o eventos de dominio, nunca por tablas ajenas.
- Las lecturas para listados pueden usar un JOIN de solo lectura sobre tablas de otro módulo; las escrituras siempre pasan por el puerto público del módulo dueño.
- Las reglas se verifican en CI con una prueba de arquitectura.

**Seguridad (ADR-007):** `JwtAuthGuard`, `RolesGuard` y límite de intentos, globales y privados por defecto; la relación con el recurso (por ejemplo, gestor y CV) la verifica el caso de uso.

### 8.3 Frontend: Feature-Sliced Design v2.1 (ADR-006)

| Capa | Contenido en la plataforma |
|---|---|
| app | Router con guardas por rol, providers, estilos globales |
| pages | recomendaciones, buscar-convocatorias, convocatoria-detalle, perfil, mis-postulaciones, gestor-convocatorias, gestor-postulantes, admin-moderacion, admin-metricas, login |
| widgets | app-header (menú según rol) |
| features | postular, filtrar-convocatorias, auth |
| entities | sesion, perfil, convocatoria, postulacion, recomendacion |
| shared | cliente API con los tipos del contrato, UI kit, validación con Zod, rutas, configuración |

**Reglas del frontend:**

- Pages first.
- Solo se importa de capas inferiores.
- Cada slice tiene su API pública (`index.ts`).
- `@x` solo entre entities.
- Las reglas se verifican con Steiger en CI.
- La UI oculta acciones según el rol, pero quien autoriza es el backend.

### 8.4 Flujo del Matching IA

1. El voluntario abre su feed. La SPA llama a `GET /recomendaciones`.
2. Los guards validan el JWT y la política.
3. `RecomendarOportunidades` busca el ranking en la caché de Redis. Si existe, responde sin generar una traza nueva.
4. Obtiene el perfil **minimizado** (sin nombre, correo, documento ni ubicación exacta) a través de `PerfilPort`.
5. `CandidateSelector` obtiene candidatas aplicando **filtros duros** con la búsqueda de PostgreSQL.
6. `PromptBuilder` obtiene la versión `production` del prompt desde Langfuse (con respaldo en el repositorio) y arma el prompt.
7. `LlmMatchingAdapter` envía el prompt y el **JSON Schema** generado desde Zod.
8. `StructuredOutputValidator` valida la respuesta. **Si no cumple, se descarta y no se muestra.** En ese caso se muestran las candidatas filtradas sin puntaje personalizado.
9. `MatchRanker` (dominio) ordena y adapta los puntajes, razones y advertencias.
10. Se registra la recomendación en PostgreSQL (versión de prompt y `traceId`), se guarda en caché y se cierra la traza en Langfuse.
11. Si el voluntario postula o califica la recomendación, el feedback se registra como un **score** en Langfuse.

### 8.5 Datos

- **PostgreSQL:** esquemas `identidad`, `perfiles`, `convocatorias`, `matching`, `postulaciones`, `moderacion` y `metricas`. Búsqueda full-text con `tsvector` e índice GIN.
- **Redis:** caché de rankings con tiempo de expiración, y colas BullMQ `notificaciones`, `ingesta` y `metricas`.
- **AWS S3:** bucket privado y cifrado; acceso solo con URLs prefirmadas de corta duración.

### 8.6 Despliegue (ADR-010)

- **Desarrollo:** Docker Compose con `web`, `api`, `worker`, `postgres` y `redis`, más un bucket S3 de desarrollo.
- **Producción:** un proyecto Railway con los servicios `web`, `api`, `worker`, PostgreSQL y Redis en red privada, más AWS S3. Solo `web` y `api` tienen dominio público.

### 8.7 Diagramas del modelo C4

El modelo está en `plataforma-voluntariados.dsl` (Structurizr DSL). Vistas:

| Vista | Contenido |
|---|---|
| C1-Contexto | Actores, sistemas externos y la plataforma |
| C2-Contenedores | SPA, API, worker, PostgreSQL, Redis y S3 |
| C3-Frontend-FSD | Capas de Feature-Sliced Design |
| C3-Backend-Modulos | Módulos hexagonales y guards de seguridad |
| C3-Matching-IA-Hexagonal | Detalle del módulo Matching IA por anillos del hexágono |
| Flujo-Matching-IA | Vista dinámica de una solicitud de recomendaciones |
| D1-Desarrollo-Local | Despliegue con Docker Compose |
| D2-Produccion-Railway | Despliegue en Railway y AWS S3 |

El modelo de la versión 1 (`structurizr-playground.dsl`) se conserva como referencia histórica.

## 9. Resumen de ADRs

| ADR | Decisión | Estado |
|---|---|---|
| ADR-001 | Separar ingesta de la publicación oficial | Vigente |
| ADR-002 | Perfil estructurado y CV adjunto | Vigente |
| ADR-003 | Privacidad por diseño y Zero Trust | Vigente (implementado por ADR-007) |
| ADR-004 | Matching con LLM y salida estructurada | Vigente (actualizado: esquema Zod compartido) |
| ADR-005 | Arquitectura hexagonal en el backend NestJS | Vigente |
| ADR-006 | Frontend React con Feature-Sliced Design v2.1 | Vigente |
| ADR-007 | Seguridad con guards de NestJS | Vigente |
| ADR-008 | Colas BullMQ sobre Redis | Vigente |
| ADR-009 | Búsqueda con PostgreSQL full-text | Vigente |
| ADR-010 | Railway, AWS S3 y Docker Compose | Vigente |
| ADR-011 | Observabilidad del Matching IA con Langfuse | Vigente |
| ADR-012 | Especificaciones con OpenSpec | Vigente |
| ADR-013 | Pruebas de componentes con Vitest Browser Mode | Vigente |
| ADR-014 | Claude Code con reglas en CLAUDE.md | Vigente |
| ADR-015 | Ubicación: geocodificación, mapas y búsqueda por distancia | Vigente |
| ADR-016 | Denuncias en lugar de moderación previa | Vigente |

El texto completo de cada ADR está en `docs/adr/` y se consulta con Log4brains (`npm run adr:preview`).

## 10. Trazabilidad

**Requerimientos funcionales**

| Requerimiento | Drivers | ADRs | Tendencia relacionada |
|---|---|---|---|
| RF-01 Gestión de perfiles | DA-01, DA-07 | ADR-002, ADR-003, ADR-010 | React |
| RF-02 Búsqueda de oportunidades | DA-02, DA-04, DA-10 | ADR-006, ADR-009, ADR-015 | React |
| RF-03 Matching personalizado | DA-04, DA-11, DA-14 | ADR-004, ADR-009, ADR-011 | Structured output from LLMs, Langfuse |
| RF-04 Postulación | DA-05, DA-07 | ADR-003, ADR-007 | React, Browser-based component testing |
| RF-05 Seguimiento de postulación | DA-05, DA-09 | ADR-008 | React |
| RF-06 Publicación de convocatorias | DA-02, DA-08 | ADR-005, ADR-015, ADR-016 | OpenSpec |
| RF-07 Revisión de postulantes | DA-07 | ADR-003, ADR-007 | React |
| RF-08 Notificaciones | DA-05, DA-09 | ADR-008 | — |
| RF-09 Ingesta controlada | DA-03, DA-09 | ADR-001, ADR-008 | — |
| RF-10 Moderación | DA-02, DA-03 | ADR-001, ADR-016 | React |
| RF-11 Métricas | DA-06 | ADR-008, ADR-011 | Langfuse |
| RF-12 Integración futura LinkedIn | DA-01, DA-08 | ADR-002, ADR-005 | — |

**Requerimientos no funcionales**

| Requerimiento | ADRs |
|---|---|
| RNF-01 Rendimiento | ADR-004, ADR-008, ADR-009 |
| RNF-02 Seguridad | ADR-003, ADR-007 |
| RNF-03 Privacidad | ADR-002, ADR-003, ADR-007, ADR-010, ADR-015 |
| RNF-04 Disponibilidad | ADR-008, ADR-010 |
| RNF-05 Confiabilidad | ADR-008 |
| RNF-06 Modificabilidad | ADR-005, ADR-006 |
| RNF-07 Explicabilidad | ADR-004, ADR-013 |
| RNF-08 Trazabilidad | ADR-004, ADR-011, ADR-016 |
| RNF-09 Observabilidad | ADR-011 |
| RNF-10 Testabilidad | ADR-012, ADR-013, ADR-014 |

**Tendencias**

| Tendencia | ADR | Drivers |
|---|---|---|
| Structured output from LLMs | ADR-004 | DA-11, DA-12 |
| Browser-based component testing | ADR-013 | DA-12, DA-14 |
| Claude Code | ADR-014 | DA-12, DA-14 |
| OpenSpec | ADR-012 | DA-12, DA-14 |
| Langfuse | ADR-011 | DA-11, DA-12, DA-14 |
| React | ADR-006 | DA-12 |

## 11. Observaciones para sustentación

**¿Por qué un monolito modular y no microservicios?**
Un equipo de cinco no necesita el costo operativo de los microservicios. Cada módulo es un hexágono que solo se comunica por puertos públicos o eventos, así que puede extraerse como servicio si alguna vez hace falta. Eso además corrige la contradicción de la versión 1, donde la arquitectura limpia modular descartaba los microservicios pero el C2 los dibujaba.

**Sin API Gateway, ¿cómo se cumple Zero Trust?**
Cada petición pasa por guards globales que son privados por defecto: JWT, políticas que verifican el rol y la relación con el recurso, y límite de peticiones. Los CVs solo se entregan con URLs prefirmadas tras aprobar la política. Con un solo backend, un gateway agregaba un punto único de fallo sin servicios que enrutar.

**¿Cómo se cumple p95 ≤ 2 s si el LLM es lento?**
El RNF-01 aplica a candidatas ya filtradas. El prefiltro en PostgreSQL reduce el trabajo del LLM, y el ranking se guarda en Redis, así que las visitas siguientes se sirven desde caché. La primera generación puede tardar más; por eso la interfaz muestra un estado de carga.

**¿Langfuse ve datos personales?**
No. El LLM y Langfuse reciben un perfil minimizado y un identificador seudónimo, y la función `mask` del SDK funciona como segunda barrera. La integración vive solo en el backend, detrás de un puerto.

**¿Qué pasa si el LLM falla o responde mal?**
El validador Zod descarta la respuesta y no se muestra nada inválido. El voluntario ve las candidatas filtradas sin puntaje personalizado. Langfuse registra el fallo para analizarlo.

**¿Alcanza el plan gratuito de Langfuse?**
Una ejecución sin caché usa unas 7 a 8 unidades: 1 traza, 5 observaciones y los scores. Con 50 000 unidades al mes son unas 6 000 ejecuciones, unas 15 por voluntario si son 400. Las respuestas en caché no consumen unidades. La retención es de 30 días, por eso la trazabilidad de largo plazo (RNF-08) se guarda en PostgreSQL.

**¿Por qué PostgreSQL y no un motor de búsqueda?**
El volumen del MVP es bajo, y PostgreSQL full-text con índices lo cubre sin sincronización ni otro servicio. Como la búsqueda está detrás de un puerto, un motor dedicado se puede incorporar después sin tocar los casos de uso.

**¿Cómo evitan que Claude Code rompa la arquitectura?**
Las reglas están en CLAUDE.md, pero no confiamos solo en ellas: la prueba de arquitectura del backend y Steiger las verifican en CI, y el equipo revisa cada propuesta de OpenSpec antes de implementarla.

**¿Qué cambió respecto a la versión 1?**
Se reemplazaron cuatro decisiones del documento del 13/09: la arquitectura limpia modular pasó a hexagonal (ADR-005), el bus de eventos a colas BullMQ (ADR-008), el gateway APISIX a guards de NestJS (ADR-007) y el buscador dedicado a PostgreSQL full-text (ADR-009). Las decisiones anteriores se retiraron del registro; su historial queda en Git y en el PDF original.
