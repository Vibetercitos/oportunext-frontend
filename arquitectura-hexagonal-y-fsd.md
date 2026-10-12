# Investigación: arquitectura hexagonal y Feature-Sliced Design

**Plataforma de Voluntariados** · Taller de Aplicaciones Sociales · UNMSM · Grupo 4 · 11/10/2026

Base técnica de los ADR-005 (backend NestJS hexagonal) y ADR-006 (frontend React con FSD). Las fuentes están al final.

---

## Parte 1. Arquitectura hexagonal (puertos y adaptadores)

### 1.1 Origen y problema que resuelve

La propuso **Alistair Cockburn** (2005). Su intención:

> "Allow an application to equally be driven by users, programs, automated test or batch scripts, and to be developed and tested in isolation from its eventual run-time devices and databases."

Ataca dos problemas con una misma causa:

1. **La lógica de negocio se filtra a la interfaz**, lo que impide probarla de forma automática o usarla desde otros programas o procesos por lotes.
2. **La lógica se enreda con la base de datos**, y el trabajo se detiene cuando la base cambia o no está disponible.

La idea central: la asimetría que importa **no es arriba/abajo** (capas), sino **dentro/fuera** de la aplicación. Un diagrama de capas invita a que la lógica cruce sus fronteras y solo dibuja dos lados (UI y BD), cuando una aplicación real habla con muchos sistemas.

### 1.2 Conceptos

| Concepto | Definición | En nuestro proyecto |
|---|---|---|
| **Aplicación (el hexágono)** | Reglas de negocio y casos de uso. No conoce tecnologías. | Dominio y aplicación de cada módulo NestJS |
| **Puerto** | "Una conversación con propósito" entre la aplicación y el exterior; es una API definida por la aplicación. | `LlmMatchingPort`, `CandidatasPort`, `RecomendacionesCachePort` |
| **Adaptador** | Traduce entre una tecnología concreta y un puerto. Un puerto admite varios adaptadores. | `LlmMatchingAdapter`, `RedisRecomendacionesCache`, adaptador en memoria para pruebas |
| **Lado primario (driving)** | Actores que **inician** la conversación. | Controladores REST, procesadores BullMQ, handlers de eventos, pruebas |
| **Lado secundario (driven)** | Actores a los que la aplicación **llama**. | PostgreSQL, Redis, AWS S3, LLM, Langfuse, correo, mapas |

**¿Por qué un hexágono?** No tiene que ver con el número seis: es una forma que deja espacio para dibujar varios puertos y adaptadores, y hace visible la frontera dentro/fuera.

**Regla de dependencia.** Las dependencias apuntan **hacia adentro**: los adaptadores dependen de los puertos, nunca al revés. Es el Principio de Inversión de Dependencias: "los módulos de alto nivel no deben depender de los de bajo nivel". La aplicación define la interfaz y la infraestructura la implementa.

### 1.3 Relación con Clean Architecture y Onion

Las tres comparten la misma regla: dominio en el centro y dependencias hacia adentro.

- **Hexagonal** pone el énfasis en los **puertos**, es decir, en las fronteras con el exterior.
- **Onion** y **Clean** detallan los **anillos internos**: entidades, casos de uso y adaptadores de interfaz.

En la práctica se combinan. Tomamos de hexagonal los puertos y adaptadores, y de Clean, la separación entre dominio y casos de uso dentro del hexágono.

### 1.4 Capas dentro de cada hexágono

| Capa | Contiene | Puede depender de |
|---|---|---|
| **Dominio** | Entidades, value objects, servicios de dominio, errores de dominio. Reglas e invariantes. | Nada (TypeScript puro) |
| **Aplicación** | Casos de uso (uno por acción), puertos de entrada y de salida. Orquesta, no decide reglas de negocio. | Dominio |
| **Infraestructura** | Adaptadores de entrada (controladores, procesadores de colas, handlers de eventos) y de salida (repositorios, clientes de APIs). | Aplicación y dominio |

### 1.5 Hexagonal en NestJS

NestJS **no impone** esta arquitectura: su estructura por defecto es controlador → servicio → repositorio. Pero su sistema de módulos y de inyección de dependencias la facilita.

**Puertos como clases abstractas.** Las interfaces de TypeScript desaparecen al compilar y no sirven como token de inyección. Una clase abstracta sí existe en tiempo de ejecución: funciona como contrato y como token a la vez. La alternativa documentada por NestJS es usar un `Symbol` con `@Inject()`.

```ts
// modules/matching/application/ports/out/llm-matching.port.ts
export abstract class LlmMatchingPort {
  abstract evaluar(entrada: EntradaMatching): Promise<EvaluacionLlm>;
}
```

**Casos de uso sin NestJS.** La regla del proyecto es que `domain/` y `application/` no importan `@nestjs/*`, ni ORM, ni SDKs. El caso de uso es una clase normal:

```ts
// modules/matching/application/use-cases/recomendar-oportunidades.ts
export class RecomendarOportunidades {
  constructor(
    private readonly perfiles: PerfilPort,
    private readonly candidatas: CandidatasPort,
    private readonly llm: LlmMatchingPort,
    private readonly cache: RecomendacionesCachePort,
  ) {}

  async ejecutar(voluntarioId: string): Promise<Recomendacion[]> { /* ... */ }
}
```

**El cableado vive en el módulo**, que pertenece a la infraestructura:

```ts
// modules/matching/matching.module.ts
@Module({
  imports: [PerfilesModule, ConvocatoriasModule],
  controllers: [MatchingController],
  providers: [
    { provide: LlmMatchingPort, useClass: LlmMatchingAdapter },
    { provide: RecomendacionesCachePort, useClass: RedisRecomendacionesCache },
    { provide: PerfilPort, useClass: PerfilesModuleAdapter },
    { provide: CandidatasPort, useClass: ConvocatoriasModuleAdapter },
    {
      provide: RecomendarOportunidades,
      useFactory: (p, c, l, k) => new RecomendarOportunidades(p, c, l, k),
      inject: [PerfilPort, CandidatasPort, LlmMatchingPort, RecomendacionesCachePort],
    },
  ],
})
export class MatchingModule {}
```

Para cambiar de proveedor LLM o probar sin red basta con cambiar `useClass`: el caso de uso no se toca.

**Estructura de carpetas por módulo:**

```
apps/api/src/
├── modules/
│   └── matching/
│       ├── domain/                 # Recomendacion, Puntaje, Razon, Advertencia, MatchRanker
│       ├── application/
│       │   ├── ports/in/           # contratos de los casos de uso
│       │   ├── ports/out/          # LlmMatchingPort, CandidatasPort, PerfilPort, ...
│       │   └── use-cases/          # RecomendarOportunidades, RegistrarFeedback
│       ├── infrastructure/
│       │   ├── in/                 # MatchingController, PostulacionCreadaHandler
│       │   └── out/                # LlmMatchingAdapter, RedisRecomendacionesCache, LangfuseAdapter, ...
│       └── matching.module.ts      # cableado puertos -> adaptadores
├── shared/                         # kernel: errores base, decoradores de seguridad
├── main.ts                         # entrypoint de la API
└── main.worker.ts                  # entrypoint del worker (procesadores BullMQ)
```

**Comunicación entre módulos.** Un módulo **nunca** importa archivos internos de otro ni lee sus tablas. Tiene dos formas de hablar con otro módulo:

- Su **puerto público**: un provider exportado en el `@Module`, que hace de fachada.
- **Eventos de dominio** dentro del proceso (`@nestjs/event-emitter`).

Para el trabajo durable o pesado se usan colas (ADR-008). Cada módulo es dueño de **su esquema** en PostgreSQL.

**Lecturas (CQS).** Las consultas simples que no cambian estado, como los reportes de Métricas, pueden ir directo a SQL sin pasar por entidades de dominio. La guía Domain-Driven Hexagon lo recomienda para no forzar abstracciones inútiles.

**Mapeos.** Hay tres representaciones:

- **DTO de la API:** el contrato con el frontend, validado con Zod.
- **Modelo de dominio:** las reglas.
- **Modelo de persistencia:** las tablas.

Un cambio en una no obliga a cambiar las otras.

**Pruebas por capa:**

| Capa | Tipo de prueba | Dependencias |
|---|---|---|
| Dominio | Unitaria pura | Ninguna |
| Casos de uso | Unitaria con adaptadores en memoria | Implementaciones fake de los puertos |
| Adaptadores de salida | Integración | PostgreSQL y Redis reales (Docker) |
| Adaptadores de entrada | e2e de la API | Aplicación NestJS completa |

**Cómo hacer cumplir la regla.** La disciplina no basta: hay que verificarla en CI. Ejemplo con dependency-cruiser:

```js
// .dependency-cruiser.cjs (extracto)
module.exports = {
  forbidden: [
    {
      name: 'dominio-y-aplicacion-sin-infraestructura',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/(domain|application)/' },
      to: { path: '^src/modules/[^/]+/infrastructure/|@nestjs|node_modules/(bullmq|ioredis|@aws-sdk|@langfuse)' },
    },
    {
      name: 'sin-acceso-a-internos-de-otro-modulo',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/[^/]+/(domain|application|infrastructure)/', pathNot: '^src/modules/$1/' },
    },
  ],
};
```

### 1.6 Riesgos y cómo los mitigamos

| Riesgo | Mitigación |
|---|---|
| Sobre-abstracción: puertos que nadie necesita | Crear un puerto solo donde hay tecnología externa o frontera entre módulos |
| Más archivos y mapeos | Plantillas de módulo y reglas en CLAUDE.md (ADR-014) |
| Módulos CRUD simples con mucho código | Dominio delgado; lecturas directas (CQS) |
| Violaciones de la regla de dependencia | dependency-cruiser en CI y revisión en el PR |

### 1.7 Aplicado al Matching IA

| Puerto (aplicación) | Adaptador de producción | Adaptador de prueba |
|---|---|---|
| `PerfilPort` | `PerfilesModuleAdapter` (puerto público de Perfiles) | Perfil fijo en memoria |
| `CandidatasPort` | `ConvocatoriasModuleAdapter` (búsqueda PostgreSQL) | Lista de convocatorias fija |
| `LlmMatchingPort` | `LlmMatchingAdapter` + `StructuredOutputValidator` | Respuesta JSON grabada |
| `PromptRegistryPort` | `LangfuseAdapter` (prompts versionados) | Prompt del repositorio |
| `TracingPort` | `LangfuseAdapter` (OpenTelemetry) | No-op |
| `RecomendacionesCachePort` | `RedisRecomendacionesCache` | Map en memoria |
| `RecomendacionesRepositoryPort` | `PostgresRecomendacionesRepository` | Arreglo en memoria |

---

## Parte 2. Feature-Sliced Design (FSD)

### 2.1 Qué es

> "Feature-Sliced Design (FSD) is an architectural methodology for scaffolding front-end applications."

FSD es un conjunto de reglas y convenciones para organizar el código del frontend, con su propio linter (Steiger). Organiza el código en tres niveles: **capas → slices → segmentos**.

### 2.2 Capas

Son estándar, sus nombres importan y van de arriba hacia abajo:

| Capa | Propósito | ¿Tiene slices? |
|---|---|---|
| **app** | Todo lo que hace correr la app: rutas, entrypoint, providers, estilos globales | No |
| ~~processes~~ | Obsoleta; su contenido va a `features` y `app` | — |
| **pages** | Pantallas completas, o partes grandes en rutas anidadas | Sí |
| **widgets** | Bloques grandes y autosuficientes de UI | Sí |
| **features** | Implementaciones **reutilizadas** de acciones de usuario con valor de negocio | Sí |
| **entities** | Entidades de negocio (usuario, convocatoria, postulación...) | Sí |
| **shared** | Base reutilizable desacoplada de la lógica de negocio | No |

### 2.3 Slices y segmentos

- **Slice:** división por **dominio de negocio** dentro de una capa (`entities/convocatoria`, `pages/recomendaciones`). Los nombres los elige el equipo.
- **Segmento:** división por **propósito técnico** dentro de un slice, o directamente en `app` y `shared`:

| Segmento | Contenido |
|---|---|
| `ui` | Componentes, formateadores, estilos |
| `api` | Peticiones al backend, tipos y mapeos |
| `model` | Esquemas, stores, lógica de negocio del slice |
| `lib` | Código auxiliar del slice |
| `config` | Configuración y feature flags |

Se desaconsejan nombres por **esencia** (`components`, `hooks`, `types`): los segmentos se nombran por **propósito**.

### 2.4 Reglas

1. **Regla de importación.** "Modules on one layer can only know about and import from modules from the layers strictly below." Una página puede importar de widgets, features, entities y shared; una entity, solo de shared.
2. **Sin imports entre slices de la misma capa.** "Slices cannot use other slices on the same layer." `features/postular` no importa de `features/filtrar-convocatorias`.
3. **API pública.** Cada slice expone un `index.ts` y el resto del código importa **solo** desde ahí. Se evita `export *`, que oculta la interfaz y filtra internos. En `shared/ui` y `shared/lib`, cada componente o librería tiene su propio índice.
4. **Cross-imports con `@x` (solo en entities).** Si `entities/postulacion` necesita un tipo de `entities/convocatoria`, esta declara una API pública dedicada:

```
entities/convocatoria/
├── @x/
│   └── postulacion.ts     ← API solo para entities/postulacion
└── index.ts               ← API pública normal
```

```ts
// entities/postulacion/model/postulacion.ts
import type { Convocatoria } from '@/entities/convocatoria/@x/postulacion';
```

5. **Imports dentro y entre slices.** Dentro de un slice se usan rutas relativas; entre slices, rutas absolutas con alias (`@/`). Así se evitan importaciones circulares a través del `index.ts`.

### 2.5 FSD v2.1: "pages first"

Es el cambio principal de la v2.1, que no rompe compatibilidad con la v2.0:

> "We recommend starting with pages, and possibly even stopping there."
> "Keep most of the UI and logic in each individual page, maintaining a reusable foundation in Shared."

| v2.0 | v2.1 |
|---|---|
| Identificar entities y features desde el inicio, aun las más pequeñas | Empezar por las páginas |
| Las páginas eran casi solo composición | La UI y la lógica que no se reutiliza **se quedan en la página** |
| Muchas features pequeñas | Se extrae a una capa inferior **solo al reutilizar en varias páginas** |

Criterio de extracción:

- **widget:** un bloque grande reutilizado entre páginas, o uno de varios bloques grandes e independientes de una misma página.
- **feature:** una interacción reutilizada en varias páginas ("not everything needs to be a feature").
- **entity:** un concepto del negocio que el producto maneja.
- **Si nada de lo anterior aplica, queda en la página.**

La v2.1 también aclara qué puede ir en **shared**: constantes de rutas y llamadas a la API, siempre que no contengan lógica de negocio.

### 2.6 Steiger: el linter oficial

```bash
npm i -D steiger @feature-sliced/steiger-plugin
npx steiger ./src
```

Reglas clave:

- `fsd/forbidden-imports`: imports hacia capas superiores o entre slices.
- `fsd/no-public-api-sidestep`: saltarse el `index.ts`.
- `fsd/public-api`: slices sin API pública.
- `fsd/insignificant-slice`: slices usados por una sola página; según pages first, deberían volver a esa página.
- `fsd/excessive-slicing`: demasiados slices en una capa.
- `fsd/segments-by-purpose`: segmentos nombrados por esencia.

Steiger está en beta. Corre en CI junto con ESLint.

### 2.7 Estructura propuesta para la plataforma

Los slices de capas inferiores aparecen solo donde hay reutilización real.

```
apps/web/src/
├── app/
│   ├── routes/          # router + guardas de ruta por rol
│   ├── providers/       # sesión, cliente de datos
│   ├── styles/
│   └── entrypoint/
├── pages/
│   ├── recomendaciones/         # feed del Matching IA (tarjetas con razones y advertencias)
│   ├── buscar-convocatorias/
│   ├── convocatoria-detalle/
│   ├── perfil/
│   ├── mis-postulaciones/
│   ├── gestor-convocatorias/
│   ├── gestor-postulantes/
│   ├── admin-moderacion/
│   ├── admin-metricas/
│   └── login/
├── widgets/
│   └── app-header/              # cabecera y menú según rol (todas las páginas)
├── features/
│   ├── postular/                # desde recomendaciones y desde el detalle
│   ├── filtrar-convocatorias/   # búsqueda y panel del gestor
│   └── auth/                    # login y cierre de sesión
├── entities/
│   ├── sesion/                  # usuario actual y rol
│   ├── perfil/
│   ├── convocatoria/
│   ├── postulacion/
│   └── recomendacion/
└── shared/
    ├── api/                     # cliente HTTP + esquemas Zod de @plataforma/contracts
    ├── ui/                      # kit de componentes (un índice por componente)
    ├── lib/permisos/            # puede(rol, accion)
    ├── routes/                  # constantes de rutas
    └── config/
```

### 2.8 Interfaz según rol y permisos

- `entities/sesion` expone el usuario actual y su rol.
- `shared/lib/permisos` responde `puede(rol, accion)` sin lógica de negocio.
- `app/routes` protege las rutas por rol; cada página o widget oculta las acciones no permitidas.
- **Importante:** la UI solo oculta. **Quien autoriza es el backend** (guards de NestJS, ADR-007).

### 2.9 Errores comunes

| Error | Corrección |
|---|---|
| Crear features "por si acaso" | Pages first: extraer cuando haya reutilización |
| `features/a` importa de `features/b` | Subir la composición a la página o a un widget |
| Importar archivos internos de un slice | Usar su `index.ts` |
| Lógica de negocio en `shared` | Moverla a la entity o feature correspondiente |
| Segmentos `components/`, `hooks/` | Nombrar por propósito: `ui`, `model`, `api`, `lib` |

---

## Parte 3. Cómo encajan backend y frontend

Ambas arquitecturas comparten la misma idea: **una regla de dependencia en una sola dirección, APIs públicas y verificación automática**.

| | Backend: hexagonal | Frontend: FSD |
|---|---|---|
| Unidad | Módulo (hexágono) | Slice |
| Dirección de dependencias | Hacia el dominio | Hacia `shared` |
| Frontera pública | Puerto público exportado por el módulo | `index.ts` del slice |
| Comunicación lateral | Puertos públicos o eventos; nunca internos | Prohibida, salvo `@x` en entities |
| Verificación en CI | dependency-cruiser | Steiger |

**El contrato compartido.** El único acoplamiento entre los dos lados es un paquete de esquemas Zod en un monorepo:

```
apps/api/          # NestJS hexagonal
apps/web/          # React + Vite FSD
packages/contracts # esquemas Zod: DTOs de la API y salida del Matching IA
```

```ts
// packages/contracts/src/matching.ts
import { z } from 'zod';

export const RecomendacionSchema = z.object({
  convocatoriaId: z.string(),
  puntaje: z.number().int().min(0).max(100),
  razones: z.array(z.string()).min(1),
  advertencias: z.array(z.string()),
});
export type Recomendacion = z.infer<typeof RecomendacionSchema>;
```

El mismo esquema cumple cuatro funciones:

- Genera el JSON Schema que se envía al LLM (salida estructurada).
- Valida la respuesta en el `StructuredOutputValidator`.
- Valida el DTO de la API.
- Tipa el frontend y los mocks de MSW.

---

## Fuentes

- Alistair Cockburn, [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- NestJS, [Custom providers](https://docs.nestjs.com/fundamentals/custom-providers)
- NestJS, [Queues (BullMQ)](https://docs.nestjs.com/techniques/queues)
- Sairyss, [Domain-Driven Hexagon](https://github.com/Sairyss/domain-driven-hexagon)
- Feature-Sliced Design, [Overview](https://feature-sliced.design/docs/get-started/overview)
- Feature-Sliced Design, [Layers](https://feature-sliced.design/docs/reference/layers)
- Feature-Sliced Design, [Public API](https://feature-sliced.design/docs/reference/public-api)
- Feature-Sliced Design, [Migration from v2.0 to v2.1](https://feature-sliced.design/docs/guides/migration/from-v2-0)
- Feature-Sliced Design, [Release v2.1: Pages come first!](https://github.com/feature-sliced/documentation/releases/tag/v2.1)
- [Steiger](https://github.com/feature-sliced/steiger)
