---
name: DWES UD02
description: >
  Úsala cuando el alumno trabaje la UD02 del módulo DWES, «Desarrollo de
  servicios web en .NET», en el Técnico Superior en Desarrollo de Aplicaciones
  Web. Obliga a consultar el servidor MCP mcp-daw (list_sources → get_unit →
  list_outcomes → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer código y a
  no inventar reglas fuera del material del profesor. Resume la radiografía de
  la unidad: temario, prácticas, patrones, librerías, forma de testear y
  proyectos asociados.
---

# DWES · UD02 — Desarrollo de servicios web en .NET

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("dwes-UD02")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="dwes-UD02")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="dwes-UD02") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="dwes-UD02", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="dwes-UD02"` en `search`): nada de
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
1. get_assessment(unit="dwes-UD02")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

Todo publicado en la raíz del repositorio de la unidad:

- `00-comandos.md` — guía de supervivencia de la CLI de .NET: crear proyectos
  y soluciones, scaffolding, hot reload, compilar, paquetes NuGet.
- `01-conceptos-servicios.md` — qué es un servicio web, HTTP, estructura de un
  proyecto .NET, NuGet, configuración en ASP.NET Core.
- `02-rest-api.md` — REST: recursos y endpoints, métodos HTTP, códigos de
  respuesta, request/response.
- `03-minimal-apis.md` — minimal APIs: estructura, rutas, métodos de
  respuesta, clave primaria.
- `04-controladores-mvc.md` — controladores MVC, rutas por atributo,
  resultados y prueba con Bruno.
- `05-arquitectura-pipeline.md` — framework ASP.NET Core, arquitectura de una
  web API, pipeline HTTP, Kestrel, `Program.cs`.
- `06-inyeccion-dependencias.md` — DI, tiempos de vida, constructores
  primarios (C# 15), interfaces, registro en `Program.cs`.
- `07-excepciones-patron-result.md` — modelado de dominio, excepciones en
  ASP.NET Core, patrón Result, union types (C# 15 / .NET 11).
- `08-dtos-mapeadores-validaciones.md` — DTOs de request/response, mapeadores,
  validaciones, consultas y query parameters.
- `09-configuracion-logging.md` — configuración y logging en ASP.NET Core con
  buenas prácticas.
- `10-pruebas-despliegue.md` — tests unitarios con NUnit, mocks con Moq,
  cobertura, despliegue con Docker y Podman.
- `11-clean-architecture.md` — arquitectura en capas, onion, Clean
  Architecture y CQRS.
- `12-entity-framework-core.md` — fundamentos, configuración con data
  annotations y fluent API, relaciones.
- `13-mongodb-cassandra.md` — NoSQL: modelo de documentos, MongoDB con driver
  nativo y con EF Core, comparativa.
- `14-cache-redis.md` — caché: tipos, algoritmos, estrategias de acceso,
  Redis y memcached.
- `15-transacciones-identificadores.md` — concurrencia, transacciones,
  control de concurrencia, claves primarias.
- `16-autenticacion.md` — JWT en profundidad, BCrypt, enfoque manual «estilo
  tienda», OAuth2 con proveedores externos.
- `17-autorizacion.md` — roles, claims y políticas de autorización.
- `18-websockets-signalr.md` — WebSocket nativo vs SignalR, SignalR con
  Identity y JWT.
- `19-graphql.md` — HotChocolate en ASP.NET Core: tipos, esquema, inputs,
  queries.
- `20-file-storage.md` — wwwroot y ficheros estáticos, interfaz
  `IStorageService` e implementación en sistema de ficheros.
- `21-email-services.md` — sistema de email con MailKit e
  `IEmailService` (con servicio de desarrollo en memoria).
- `22-tareas-programadas.md` — `BackgroundService`, NCrontab y Hangfire para
  producción.
- `23-optimizacion.md` — consultas a BD, caché, optimización de API, rate
  limiting.
- `24-documentacion.md` — CORS, Swagger/OpenAPI, documentar endpoints, modelos
  y autenticación JWT.
- `25-perfiles.md` — entornos, configuración por entorno, variables de
  entorno, `IWebHostEnvironment`.
- `26-organizacion-program.md` — refactorizar el `Program.cs` monolítico con
  patrón de extension methods y carpeta `Infrastructures/`.
- `27-logging.md` — Serilog, logging en servicios, Correlation ID, health
  checks.
- `28-testing.md` — tipos de tests, frameworks, estructura del proyecto de
  tests, patrón AAA.
- `29-docker.md` — Dockerfile multi-stage, docker compose, variables de
  entorno.
- `30-cqrs-mediator.md` — CQRS con commands/queries, escrituras en SQL,
  lecturas en MongoDB, consistencia eventual.
- `31-api-gateway.md` — microservicios, comunicación entre ellos, API Gateway
  con YARP (reverse proxy de Microsoft).
- `32-resumen.md` — mapa conceptual, conceptos clave, errores comunes,
  checklist, glosario y ejercicios.

### Qué se practica y cómo se evalúa

Todo en `practicas/` (publicado):

- `01-test.md` — test de opción múltiple en dos partes (temas 01-16 y temas
  17-32).
- `02-cuestionario.md` — cuestionario de investigación y desarrollo (I+D) con
  respuestas desarrolladas, mismo reparto.
- `03-practica-api-funkos.md` — «construcción de la API de Funkos»: recorre
  la unidad por pasos (definir recurso, diseñar la API en papel, minimal API,
  controladores, DI, errores con patrón Result, DTOs/validaciones/mapeadores,
  configuración y logs, persistencia real, seguridad con JWT, documentación y
  calidad, despliegue con Docker). Tecnologías: ASP.NET Core, EF Core,
  Serilog, JWT + BCrypt (`BCrypt.Net-Next`), NUnit + FluentAssertions; entrega
  con estructura de proyecto `.slnx` indicada en el enunciado.

En `practicas/` hay también la **práctica 4 (API de alquiler de vehículos) y
su guía de resolución**, pero **están excluidas del repositorio** (no se
suben): el agente no las verá por MCP; si el alumno las menciona, dilo en vez
de citar rutas que no existen para él.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Patrones y arquitectura**: DI con tiempos de vida y constructores
  primarios, patrón Result/ROP con `Result` nativo y union types (C# 15),
  DTOs con mapeadores y FluentValidation, arquitectura en capas/onion/Clean,
  CQRS con MediatR, repository, middleware con `GlobalExceptionHandler`,
  caché cache-aside con `ICacheService`, API Gateway con YARP.
- **Librerías clave de las soluciones** (de los `.csproj` de `soluciones/`):
  Minimal APIs y controladores, EF Core (SQLite, InMemory, Npgsql/PostgreSQL),
  MongoDB (`MongoDB.Driver`, `MongoDB.EntityFrameworkCore`),
  `CassandraCSharpDriver`, `StackExchange.Redis` y
  `Microsoft.Extensions.Caching.StackExchangeRedis`, FluentValidation,
  Scrutor, JWT
  (`Microsoft.AspNetCore.Authentication.JwtBearer`,
  `System.IdentityModel.Tokens.Jwt`) y OAuth con Google/Microsoft/GitHub
  (`AspNet.Security.OAuth.*`), BCrypt.Net-Next, SignalR, HotChocolate
  (GraphQL), MailKit, Refit + `Microsoft.Extensions.Http.Polly`, Serilog,
  Swashbuckle (Swagger), YARP (`Yarp.ReverseProxy`), QuestPDF, QRCoder,
  Testcontainers (PostgreSQL, MongoDB, Redis, Cassandra).
- **Cómo se testea**: **NUnit** (`NUnit`, `NUnit3TestAdapter`,
  `NUnit.Analyzers`, `Microsoft.NET.Test.Sdk`, `coverlet.collector`/`coverlet.msbuild`),
  mocks con **Moq**, aserciones con **FluentAssertions**, tests de
  integración con **Testcontainers** y `Microsoft.AspNetCore.Mvc.Testing`
  (WebApplicationFactory). Cada solución lleva su proyecto de tests al lado
  (p. ej. `soluciones/10-ProductosTest/ProductosTest.Test/`) y, cuando toca,
  carpetas `automation/` con colecciones Bruno/Postman para E2E y su
  `docker-compose.yml`/`Dockerfile`.

### Proyecto asociado

El README lista cuatro proyectos integradores (todos en el GitHub del
profesor; ninguno vive dentro del repositorio de la unidad):

- **`TiendaDawApi-NetCore`** — monolito de comercio electrónico en .NET 11 y
  C# 15 («uso de APIs para el desarrollo de servicios backend»). Solución
  `TiendaApi.slnx`: `TiendaApi.Api/` en capas dentro de un ensamblado
  (`Controllers/`, `Data/`, `Dtos/`, `Errors/`, `Exceptions/`, `GraphQL/`,
  `Infrastructures/` con un `*Config.cs` por preocupación, `Middleware/`,
  `Migrations/`, `Repositories/`, `Services/`, `Validators/`, `Mappers/`),
  `TiendaApi.Clients/` (cliente Blazor WebAssembly `ClientBlazor/` y clientes
  JS de GraphQL/SignalR/WebSocket) y `TiendaApi.Tests/` +
  `TiendaApi.Tests.E2E/`. Patrones: repository, Result
  nativo (`union Result<T, E>`, sin librería), DTOs + AutoMapper, FluentValidation en
  cascada, JWT + roles, Serilog, Polly, rate limiting, health checks,
  SignalR/WebSockets, GraphQL con HotChocolate, versionado de API
  (`Asp.Versioning`), caché Redis, BackgroundService. Documentación en
  `doc/` (ficheros numerados: arquitectura, DI, repository, EF Core,
  resultado, JWT, testing, Docker, CI/CD…). Tests: NUnit + Moq +
  FluentAssertions + Testcontainers con carpetas `Unit/` e
  `Integration/TestContainers/`; E2E con colecciones Bruno y Postman
  (newman) y un runner de Node en `Automation/`.
- **`TiendaDawApi-Cqrs-MediatR-NetCore`** — misma base refactorizada a CQRS:
  carpeta `TiendaApi.Api/MediatR/` organizada por agregado con `Commands/`,
  `Queries/`, `Notifications/` (handlers de email, SignalR y WebSocket) y
  `Sync/` (proyección de lectura), más OAuth 2.0 con Google/GitHub/Microsoft.
  Mismas librerías y tests que el monolito (los tests de integración pasan a
  probar handlers).
- **`TiendaDawApi-MicroServices-ApiGateway-NetCore`** — la API repartida en un
  conjunto de microservicios (Catálogo, Pedidos, Identidad, Histórico,
  Almacenamiento, Email, Estadísticas, Backup, GraphQL) detrás de un
  **API Gateway con YARP**; bloque `BuildingBlocks/` (clientes Refit con
  resiliencia y validación JWT, y el `Result` nativo
  (`union Result<T, E>`) compartido con `DomainError` closed) y `Services/*`
  cada uno con su `.Tests`.
  `Catalog` escribe en PostgreSQL y lee desnormalizado en MongoDB. Librerías
  adicionales: `Yarp.ReverseProxy`, Refit; tests NUnit + Testcontainers por
  servicio.
- **`TiendaDawApi-Messaging-RabbitMQ-NetCore`** — ⚠️ **NO forma parte del
  material servido**: `get_unit("dwes-UD02")` no lo devuelve y `list_sources`
  no lo lista (excluido del material publicado). No lo cites como proyecto
  accesible ni lo leas por MCP. Como contexto de aula: microservicios + gateway con
  mensajería asíncrona: `MassTransit` + `MassTransit.RabbitMQ` (versión 8.5.x
  por ser la última con licencia Apache 2.0), outbox transaccional
  (`MassTransit.EntityFrameworkCore`), contratos de mensajes en
  `BuildingBlocks/Messaging/Contracts/`, proyecciones de lectura por eventos
  e inbox de email deduplicado (SQLite). Tests con Testcontainers incluida la
  cola RabbitMQ.

### Transparencias de la unidad

En `Transparencias/DWES/` hay un deck para esta unidad:

- `UD02.md` — «Del primer endpoint a una API lista para producción»: cubre los
  puntos del temario con REST (400/409/422, 401 vs 403), minimal APIs con
  `MapGroup` y ficheros `.http`, pipeline donde «el orden importa», DI con
  Scrutor, Result nativo (`union Result<T, E>`) con CSharpFunctionalExtensions
  como alternativa, DTOs con FluentValidation y
  HATEOAS, `.env` y secretos, Docker multi-stage que excluye tests del build,
  Clean Architecture/CQRS/MediatR, ADR/MADR (ejemplo real: rate limiting
  nativo de .NET), EF Core (N+1, `AsNoTracking`, concurrencia optimista,
  `EnsureCreated` no es para producción), MongoDB/Cassandra/Redis, y una guía
  literal de comandos `dotnet` (nuevos, migraciones, user-secrets, tests con
  cobertura, `dotnet format`, scaffold). Cierra con mapa conceptual, errores
  comunes y checklist.
- Avisos destacados del material: **`localhost` no funciona entre contenedores
  → usar el nombre del servicio**, user secrets nunca al repositorio, las
  migraciones son código y se versionan.

### Puntos de atención

De la tabla «Errores comunes a evitar» del resumen (`32-resumen.md`) y del
material de clase:

- **Runtime async (.NET 11)**: en proyectos con async, activar en el
  `.csproj`: `<Features>$(Features);runtime-async=on</Features>`; en
  `net11.0` no hace falta `EnablePreviewFeatures`.
- Asincronía: `await`, nunca `.Result`/`.Wait()`; nada de `async void`;
  `CancellationToken` en métodos asíncronos.
- HTTP y datos: `IHttpClientFactory` en vez de `HttpClient` directo; CORS con
  orígenes concretos (nunca `AllowAnyOrigin()`); SQL parametrizado; `decimal`
  para dinero; `Include` de EF Core para evitar N+1; `.AsNoTracking()` en
  consultas de solo lectura.
- Validación: DTOs siempre validados (FluentValidation con `[ApiController]`);
  no exponer entidades directamente (DTOs intermedios).
- Secretos: ni en `appsettings.json` ni subidos a git; `.env` se carga en la
  shell antes de `dotnet run` y va al `.gitignore` desde el primer día.
- Docker: `.dockerignore` y evitar `COPY . .`; multi-stage build.
- Logs: rotación y retención configuradas.
- **Material no publicado**: `docs/`, `apuntes/`, `evaluacion/`, `ejemplos/`,
  `multimedia/`, la práctica 4 y su guía, y las carpetas `entregas/` y
  prácticas de cursos anteriores no están en el repositorio: no las cites como
  accesibles por MCP ni inventes su contenido.
- En los proyectos Tienda, `bin/`, `obj/`, `TestResults/`, informes E2E,
  `.env` y `AGENTS.md` (en las variantes de microservicios) no se suben.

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
