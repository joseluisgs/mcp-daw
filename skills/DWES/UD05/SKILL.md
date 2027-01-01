---
name: DWES UD05
description: >
  Úsala cuando el alumno trabaje la UD05 del módulo DWES, «Desarrollo de
  servicios web en JVM», en el Técnico Superior en Desarrollo de Aplicaciones
  Web. Obliga a consultar el servidor MCP mcp-daw (list_sources → get_unit →
  list_outcomes → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer código y a
  no inventar reglas fuera del material del profesor. Resume la radiografía de
  la unidad: temario, prácticas, patrones, librerías, forma de testear y
  proyecto asociado.
---

# DWES · UD05 — Desarrollo de servicios web en JVM

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("dwes-UD05")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="dwes-UD05")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="dwes-UD05") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="dwes-UD05", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="dwes-UD05"` en `search`): nada de
  otra unidad ni de otro módulo aunque el alumno lo pida.
- **No inventes reglas**: si algo no está en el material, dilo
  («en clase no vimos esto») en vez de rellenar con lo que «suele hacerse».
- **Cita siempre**: cada afirmación relevante lleva su fichero (`source_id` +
  `path` o la URL que devuelve `read`).
- **Proyectos**: solo los que aparezcan en el README de la unidad
  (`get_unit.projects`). No propongas otros.
- Si necesitas una herramienta que no existe, no la simules: di qué falta.

## Flujo de evaluación de mi proyecto

Cuando el alumno pida **evaluar, corregir o comparar** su trabajo (proyecto
o práctica), este es el flujo — sin saltarte ninguno:

```
1. get_assessment(unit="dwes-UD05")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
2. Leer el código del alumno         → con tus herramientas de ficheros (está en local)
3. Comparar criterio por criterio    → cada CCEE con el texto oficial delante
4. Veredicto con citas               → «cumples a) y b); falta d)» + fichero de referencia
```

El servidor no ve el código del alumno (es sin estado y solo lee material
público): `get_assessment` trae el **criterio**; el código lo lees tú. El
veredicto va CCEE por CCEE, citando el fichero de donde sale el criterio y
la solución de clase con la que comparas. Nunca evalúes con criterios
propios ni de memoria.

## Radiografía de la unidad

### Temario (apuntes)

Todo publicado en la raíz del repositorio de la unidad, en dos bloques.

**Apartado A — Bases de Java frente a C#:**

- `00-comandos.md` — guía de supervivencia: comprobar JDK/JVM, crear proyecto,
  compilar y ejecutar, dependencias con Gradle y Maven, tests.
- `01-java-vs-csharp.md` — el mismo código en otro idioma: tipos, nulos,
  clases/herencia/interfaces, lambdas, tabla puente C#↔Java.
- `02-poo-records.md` — clases, constructores, getters/setters, los cuatro
  pilares, interfaces y clases abstractas, `sealed`, records.
- `03-lombok-javadoc.md` — paquetes con Gradle y Maven, Lombok (`@Getter`,
  builder, anotaciones de datos) frente a records, Javadoc.
- `04-ficheros.md` — API de ficheros (`Path`/`Files`), rutas del proyecto,
  CSV, JSON con Jackson, XML y cuándo usar cada formato.
- `05-streams-colecciones.md` — genéricos y comodines (`extends`/`super`),
  jerarquía de colecciones, streams: operaciones intermedias y terminales,
  `Optional`.
- `06-logging.md` — por qué no basta `System.out.println`: fachada SLF4J con
  implementación Logback, patrón `{}`, niveles.
- `07-concurrencia-async.md` — hilos, pools, condiciones de carrera,
  `synchronized`/`volatile`, `CompletableFuture`.
- `08-excepciones-result.md` — árbol de excepciones, checked vs unchecked,
  try/catch/finally, try-with-resources, excepciones propias y patrón Result
  con interfaz sellada.
- `09-testing-junit-mockito.md` — test unitario con JUnit 5, aserciones,
  patrón AAA, dobles con Mockito.
- `10-sqlite-jdbi.md` — de JDBC a JDBI: consultas declaradas sobre
  interfaces, parámetros, mapeo, `@SqlUpdate`, transacciones.
- `11-retrofit.md` — consumo de APIs con Retrofit (interfaz de la API y
  cliente).
- `12-resumen-apartado.md` — resumen del apartado de Java: mapa conceptual,
  errores comunes y checklist.

**Apartado B — Servicios web con Spring Boot:**

- `13-servicios-web-y-apis-rest.md` — qué es un servicio web, REST, recursos
  y códigos de estado, Spring y Spring Boot, primer servicio.
- `14-spring-arquitectura.md` — del `curl` al controlador: Tomcat embebido,
  `SpringApplication.run`, cadena de peticiones, filtros con
  `OncePerRequestFilter`.
- `15-spring-web.md` — `@Controller` vs `@RestController`, los cinco
  mapeos, entradas (ruta/consulta/cuerpo), salidas con `ResponseEntity`.
- `16-di-spring.md` — IoC y DI, contenedor y beans, las cuatro anotaciones de
  componente, `@Configuration`/`@Bean`.
- `17-errores-servicios.md` — el error como contrato:
  `ResponseStatusException`, excepciones de dominio con `@ResponseStatus`,
  `@ControllerAdvice`, errores de validación campo a campo.
- `18-dtos-validacion.md` — patrón DTO, mapeadores, validación con
  anotaciones y `@Valid` junto a `@RequestBody`.
- `19-config-logging.md` — `application.properties` y perfiles, `@Value`,
  logging por paquete.
- `20-testing.md` — pirámide de pruebas, `@SpringBootTest`, `MockMvc`,
  `@WebMvcTest`.
- `21-arquitectura-limpia.md` — principios SOLID/DIP, capas, dependencias
  hacia dentro, estructura de paquetes.
- `22-spring-data-jpa.md` — de JDBC a JPA: entidad, identificadores,
  repositorios con consultas derivadas, relaciones.
- `23-nosql-mongodb.md` — SQL vs NoSQL, MongoDB con Spring Data
  (`@Document`, `MongoRepository`), y modelado con Cassandra.
- `24-cache-redis.md` — Redis, `@EnableCaching`, `@Cacheable`,
  `@CacheEvict`, `@CachePut`.
- `25-transacciones.md` — ACID, transacciones en JDBC y declaradas con
  `@Transactional`, dónde va la anotación.
- `26-autenticacion.md` — Spring Security, usuarios con `UserDetails`,
  `JwtService` (generar/extraer/verificar), filtro JWT.
- `27-autorizacion.md` — roles y autoridades (`ROLE_`), cadena de seguridad,
  `@PreAuthorize`, `@AuthenticationPrincipal`.
- `28-tiempo-real.md` — WebSockets: `WebSocketConfig` con handler, ciclo de
  vida, notificar desde el servicio sin bloquear.
- `29-graphql.md` — GraphQL frente a REST, esquema `schema.graphqls`,
  `@QueryMapping`/`@MutationMapping`, GraphiQL.
- `30-ficheros-email-tareas.md` — `MultipartFile`, `JavaMailSender`
  (Mailtrap en desarrollo), `@Async`, `@EnableScheduling`.
- `31-optimizacion.md` — `Pageable` y `PageResponse` («nunca un `findAll()`
  sin red»), compresión, rate limiting, resiliencia, Actuator.
- `32-documentacion.md` — springdoc (OpenAPI): `@Operation`, `@ApiResponses`,
  `@Schema`, grupos de endpoints, CORS acotado.
- `33-docker-despliegue.md` — JAR ejecutable, Dockerfile multi-stage,
  imágenes y contenedores.
- `34-api-gateway.md` — Spring Cloud Gateway: rutas, predicados, filtros,
  balanceo con `lb://`.
- `35-resumen.md` — mapa conceptual, conceptos clave, errores comunes,
  checklist, glosario y ejercicios.

### Qué se practica y cómo se evalúa

Todo en `practicas/` (publicado):

- `01-test-java.md` — cuestionario tipo test de Java (por módulos: POO,
  ficheros, streams, logging, concurrencia, excepciones, testing, SQLite,
  Retrofit…).
- `02-cuestionario-java.md` — cuestionario de investigación y desarrollo con
  preguntas abiertas sobre el apartado de Java.
- `03-repositorio_remoto.md` — «servicio con almacenamiento local y remoto»
  en Java: servicio de usuarios con caché en memoria + base de datos
  embebida (H2/SQLite) + API REST externa (JSONPlaceholder o DummyJson),
  CRUD, exportación a fichero JSON, DTOs con herramientas de conversión
  JSON→POJO, configuración externa de URL/cache/tasa de refresco,
  notificaciones de refresco y de operaciones, y logging de operaciones y
  errores; errores y excepciones con mensajes claros.
- `04-test-springboot.md` — cuestionario tipo test de Spring agrupado por
  módulos: fundamentos de Spring, Spring Boot y arquitectura web, procesamiento
  de datos y validación, Spring Data JPA, testing, ficheros y recursos,
  WebSockets, resultados avanzados y paginación, HTTP y JWT, Spring Security,
  NoSQL/MongoDB/GraphQL, Redis/email/despliegue.
- `05-cuestionario_srpingboot.md` — cuestionario de investigación y
  desarrollo sobre Spring (el nombre del fichero lleva la errata
  `srpingboot`, cópialo tal cual).

No hay carpeta `soluciones/` en esta unidad.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Patrones y arquitectura**: puente C#→Java al traducir, POO y records,
  patrón Result con interfaz sellada, DTO + mapeador, validación declarativa,
  arquitectura limpia en JVM (capas y DIP), repositorios Spring Data,
  caché con anotaciones, `@ControllerAdvice` para errores globales, gateway
  con Spring Cloud Gateway.
- **Librerías y herramientas** (según apuntes, prácticas y `build.gradle.kts`
  del proyecto asociado): JDK/JVM, Gradle con wrapper (y Maven como
  alternativa), Lombok, Jackson, SLF4J + Logback, JUnit 5, Mockito, JDBI sobre
  SQLite/H2, Retrofit, Spring Boot con sus starters (web, data-jpa,
  data-mongodb, data-redis, data-cassandra, validation, security, cache,
  thymeleaf, websocket, graphql, mail, actuator), Auth0 `java-jwt`,
  springdoc-openapi, Testcontainers, MongoDB embebido (Flapdoodle), JaCoCo
  para cobertura.
- **Cómo se testea**: **JUnit 5** con **Mockito** (patrón AAA), tests de
  servicio y de configuración por capa, pruebas de controlador con
  **MockMvc** (`@SpringBootTest`, `@WebMvcTest`), e integración con
  **Testcontainers** (PostgreSQL, MongoDB) marcadas con etiqueta `integration`
  para separarlas de las unitarias (`test` frente a `integrationTest` en
  Gradle), más cobertura con JaCoCo y E2E con colecciones Bruno/Postman y un
  runner de Node.

### Proyecto asociado

El README lista un único proyecto integrador:

- **`TiendaDawApi-SpringBoot`** — «API REST + página web de una tienda de
  productos, hecha como muestra de lo visto en clase». Java + Spring Boot +
  Gradle (versiones centrales en `build.gradle.kts`), API versionada bajo
  `/v1` con GraphQL, WebSocket y web Thymeleaf con login por sesión. Código en
  `tienda-api-spring-boot/src/main/java/dev/joseluisgs/tiendaapidaw/` con
  `config/` (auth, cache, cassandra, cors, errors, mail, ratelimit, ssl,
  storage, swagger, version, web, websockets), `rest/` por recurso (auth,
  categorias, estadisticas, pedidos, productos, storage, users) con
  `controllers/`, `dto/`, `exceptions/`, `mappers/`, `models/`,
  `repositories/`, `services/`, más `graphql/controller/`, `mail/service/`,
  `web/productos/`, `websockets/notifications/` y `utils/pagination/`.
  Patrones: repositorios Spring Data JPA, servicios, mappers, DTOs con
  validación, JWT (Auth0) con Spring Security, interceptor de rate limit,
  `GlobalExceptionHandler`, paginación con enlaces, springdoc. Tests en
  `src/test/java/…` (unitarios por capa, `config/` e `integration/` con base
  `AbstractIntegrationTest.java`) con JUnit 5 + Mockito + Testcontainers +
  Flapdoodle, JaCoCo con umbrales de cobertura en el `check`; E2E en `e2e/`
  (colecciones Bruno por carpetas, colección Postman y runner de Node).
  Documentación: `README.md` y `graphql.md` en la raíz.

### Transparencias de la unidad

En `Transparencias/DWES/` hay dos decks para esta unidad:

- `UD05-1.md` — «Programación en Java: el mismo código, otro idioma»: cubre
  el apartado de Java con tabla puente C#→Java (de LINQ a Streams, de `Task`
  a `CompletableFuture`), records y sus diferencias con C#, Gradle vs Maven
  con comandos lado a lado («Gradle no trae Maven Central por defecto»),
  Lombok («el editor en rojo que compila»), Javadoc, ficheros con
  try-with-resources y el aviso de `user.dir` (el directorio de trabajo
  cambia entre `gradlew run`, el IDE y Docker), streams con
  `extends`/`super`, SLF4J+Logback con patrón `{}`, concurrencia con
  pools y `CompletableFuture`, excepciones checked y patrón Result con
  `switch`, JUnit 5 + Mockito, JDBI sobre SQLite (`ProductosDao` +
  `JdbiManager`) y Retrofit.
- `UD05-2.md` — «Servicios web con Spring Boot: de la sintaxis de Java al
  servicio que responde»: starters y BOM, Tomcat embebido y filtros con
  `@Order`, controladores con `ResponseEntity`, DI («el constructor manda»),
  `@RestControllerAdvice` y `ProblemDetails`, DTOs y validación (paso a
  MapStruct cuando toque), perfiles y `@Profile`, `@SpringBootTest` vs
  `MockMvc` vs `@WebMvcTest` con `@MockitoBean`, arquitectura limpia, JPA con
  consultas derivadas y N+1, MongoDB/Cassandra, caché con anotaciones,
  `@Transactional`/`@Version`/`@Lock`, JWT con 401 vs 403 y roles `ROLE_`,
  WebSockets, GraphQL, `MultipartFile`/`JavaMailSender`/`@Scheduled`,
  `Pageable`, springdoc, Docker multi-stage y Spring Cloud Gateway; cierra
  con guías literales de comandos Gradle (`bootRun`, `bootJar`, `test`,
  `jacocoTestReport`, `bootBuildImage`), Docker y Git («antes de un commit,
  borra `build/` con `gradlew clean`»).

### Puntos de atención

De la tabla «Errores comunes a evitar» del resumen (`35-resumen.md`) y del
material de clase:

- **Runtime async (.NET 11)**: en proyectos con async, activar en el
  `.csproj`: `<Features>$(Features);runtime-async=on</Features>`; en
  `net11.0` no hace falta `EnablePreviewFeatures`.
- Compilar antes de ejecutar (`build` antes de `run`); comparar cadenas con
  `equals`, nunca con `==`.
- `@Valid` siempre junto a `@RequestBody` (si no, la validación no se
  ejecuta); `@EnableCaching` en la clase principal para que `@Cacheable`
  funcione.
- JWT: verificar el token (`JWT.require(...).verify(...)`), no solo
  decodificarlo; autoridades con prefijo `ROLE_` o `hasRole` no encuentra
  nada.
- Listados con `Pageable` (nunca `findAll()` sin red); ficheros siempre con
  try-with-resources.
- En proyectos nuevos, `jakarta.*` (no `javax.*`) desde el primer import; y
  métodos de negocio en inglés según la convención del curso
  (`findAll`, `findById`, `create`).
- Dockerfile multi-stage con JRE en runtime (no el JDK); cuidado con la ruta
  relativa y `user.dir`.
- Gradle: el wrapper fija la versión; `gradlew clean` antes de commitear para
  no subir `build/`.
- **Material no publicado**: `back/`, `ejemplos/`, `multimedia/`, `doc/`,
  `ejercicios/` y las prácticas de cursos anteriores no se suben al
  repositorio: no los cites como accesibles por MCP ni inventes su contenido.
  En el proyecto Spring Boot, `build/`, `logs/`, `.env` y `GUIA-MEJORA.md`
  tampoco se publican.

## RA de esta unidad

- **RA6**: Desarrolla aplicaciones web de acceso a almacenes de datos,
  aplicando medidas para mantener la seguridad y la integridad de la
  información.

  - CCEE:
    - a) Se han analizado las tecnologías que permiten el acceso mediante
      programación a la información disponible en almacenes de datos.
    - b) Se han creado aplicaciones que establezcan conexiones con bases de
      datos.
    - c) Se ha recuperado información almacenada en bases de datos.
    - d) Se ha publicado en aplicaciones web la información recuperada.
    - e) Se han utilizado conjuntos de datos para almacenar la información.
    - f) Se han creado aplicaciones web que permitan la actualización y la
      eliminación de información disponible en una base de datos.
    - g) Se han probado y documentado las aplicaciones web.

- **RA7**: Desarrolla servicios web reutilizables y accesibles mediante
  protocolos web, verificando su funcionamiento.

  - CCEE:
    - a) Se han reconocido las características propias y el ámbito de
      aplicación de los servicios web.
    - b) Se han reconocido las ventajas de utilizar servicios web para
      proporcionar acceso a funcionalidades incorporadas a la lógica de
      negocio de una aplicación.
    - c) Se han identificado las tecnologías y los protocolos implicados en
      el consumo de servicios web.
    - d) Se han utilizado los estándares y arquitecturas más difundidos e
      implicados en el desarrollo de servicios web.
    - e) Se ha programado un servicio web.
    - f) Se ha verificado el funcionamiento del servicio web.
    - g) Se ha consumido el servicio web.
    - h) Se ha documentado un servicio web.

- **RA9**: Desarrolla aplicaciones web híbridas seleccionando y utilizando
  tecnologías, frameworks servidor y repositorios heterogéneos de información.

  - CCEE:
    - a) Se han reconocido las ventajas que proporciona la reutilización de
      código y el aprovechamiento de información ya existente.
    - b) Se han identificado tecnologías y frameworks aplicables en la
      creación de aplicaciones web híbridas.
    - e) Se han utilizado librerías de código y frameworks para incorporar
      funcionalidades específicas a una aplicación web.
    - g) Se han analizado y utilizado librerías de código relacionadas con
      Big Data e inteligencia de negocios, para incorporar análisis e
      inteligencia de datos proveniente de repositorios.
    - h) Se han probado, depurado y documentado las aplicaciones generadas.
