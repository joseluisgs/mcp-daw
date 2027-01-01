---
name: DWES UD01
description: >
  Úsala cuando el alumno trabaje la UD01 del módulo DWES, «Introducción al
  desarrollo de software en Servidor», en el Técnico Superior en Desarrollo de
  Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_outcomes → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment)
  antes de proponer código y a no inventar reglas fuera del material del
  profesor. Resume la radiografía de la unidad: temario, prácticas, patrones,
  librerías, forma de testear y proyecto asociado.
---

# DWES · UD01 — Introducción al desarrollo de software en Servidor

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("dwes-UD01")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="dwes-UD01")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="dwes-UD01") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="dwes-UD01", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="dwes-UD01"` en `search`): nada de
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
1. get_assessment(unit="dwes-UD01")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

El README divide la unidad en dos partes. Todo esto está publicado en la raíz
del repositorio de la unidad:

**Parte 1 — Desarrollo web en entorno servidor (fundamentos):**

- `01-introduccion-web.md` — desarrollo web actual, front-end/back-end, modelos
  de ejecución de código, despliegue y buenas prácticas.
- `02-componentes-web.md` — división front/back, página web vs aplicación web.
- `03-arquitecturas-web.md` — cliente-servidor, modelos de arquitectura
  (monolítica, capas, microservicios, serverless), patrón MVC y principios
  SOLID.
- `04-protocolo-http.md` — formato de petición/respuesta, verbos, códigos de
  estado, cabeceras, HTTPS.
- `05-servicios-web-apis.md` — qué es un servicio web, REST, GraphQL,
  WebSocket y comparativa de protocolos.
- `06-web-dinamica.md` — estáticas vs dinámicas, SSR, tecnologías de
  generación dinámica, ejemplo «hola mundo» en ASP.NET Core.
- `07-lenguajes-frameworks.md` — tipos de ejecución (scripting, compilado,
  bytecode), plataformas LAMP/MEAN/WISA, integración de código con marcas.
- `08-servidores-web.md` — Apache, Nginx, servidores de aplicaciones y Kestrel.
- `09-despliegue.md` — escalabilidad, Docker y Podman, Kubernetes, nube, CI/CD.
- `10-seguridad-monitorizacion.md` — autenticación, autorización, JWT, HTTPS,
  amenazas y buenas prácticas.

**Parte 2 — C# avanzado para desarrollo web en entorno servidor:**

- `11-inyeccion-dependencias.md` — acoplamiento, inversión de dependencias,
  ciclo de vida de servicios, Service Locator como anti-patrón, métodos de
  inyección.
- `12-patrones-arquitecturas.md` — repository, service, factory, decorator y
  Clean Architecture con su organización de carpetas.
- `13-linq-dataframes.md` — LINQ declarativo, GroupBy, JOINs, LINQ sobre EF
  Core, PLINQ y DataFrames.
- `14-ficheros-formatos.md` — `IDisposable` y `using`, `System.IO`, streams,
  CSV con CsvHelper, JSON con System.Text.Json.
- `15-rop-result.md` — límites de las excepciones, union types, errores de
  dominio, ROP con `Result` nativo (`union Result<T, E>`, lo recomendado) y
  con librería (`CSharpFunctionalExtensions`).
- `16-concurrencia-asincronia.md` — sincronía vs asincronía, E/S, `async/await`,
  `Task` y `Task<T>`.
- `17-programacion-reactiva.md` — flujos fríos (`IAsyncEnumerable`) y calientes
  (`IObservable`), Rx.NET, Subject y operadores.
- `18-refit-apis.md` — `HttpClient`, `IHttpClientFactory`, interfaces tipadas
  con Refit, resiliencia con Polly.
- `19-configuration-logging.md` — `appsettings.json`, `IConfiguration`,
  `IOptions<T>`, Serilog como logging estructurado.
- `20-entity-framework-core.md` — ORM, `DbContext`, data annotations vs fluent
  API, CRUD, LINQ to entities, SQL raw.
- `21-sql-nosql.md` — ACID vs BASE, PostgreSQL, MongoDB, Redis y sus
  algoritmos de caché (incluida caché local con
  `Microsoft.Extensions.Caching.Memory`).
- `22-testing-avanzado.md` — NUnit, FluentAssertions, Moq, patrón AAA,
  Testcontainers con Docker y depuración en C#.
- `23-docker.md` — contenedores, Dockerfile, comandos, compose, volúmenes,
  buenas prácticas en Dockerfiles.
- `24-seguridad.md` — JWT y refresh token, hashing con BCrypt, CORS.
- `25-resumen.md` — mapa conceptual, conceptos clave, errores comunes a
  evitar, checklist, glosario y ejercicios de repaso.

Además, la unidad publica dos guías de apoyo en carpetas propias:
`csharp_inicial/` (control de versiones, gestión de proyectos, introducción y
fundamentos de C#, patrones, TDA y colecciones, ficheros, BBDD, testing) y
`supervivencia/` (git-github, docker, linux, windows, sql, mongodb, redis,
dotnet-cli, curl-http). La guía de comandos `00-comandos.md` NO está en esta
unidad (empieza en la UD02).

### Qué se practica y cómo se evalúa

Todo en `practicas/` (publicado):

- `01-test.md` — test de opción múltiple repartido en dos partes (temas
  01-10 y temas 11-25).
- `02-cuestionario.md` — cuestionario de respuestas desarrolladas, mismo
  reparto de temas.
- `03-practica-estaticas-dinamicas.md` — informe comparativo de páginas
  estáticas y dinámicas con diagrama de funcionamiento; entrega como documento
  estructurado (Markdown o PDF) citando fuentes.
- `04-spotify.md` — análisis de la arquitectura y tecnologías de Spotify
  (modelo arquitectónico, front, back, bases de datos, comunicación,
  infraestructura y diagrama).
- `05-accidentes-madrid.md` — análisis de datos de accidentes de Madrid con
  lectura de CSV (CsvHelper), batería de consultas LINQ/PLINQ y DataFrames con
  `Microsoft.Data.Analysis`, más justificación del diseño y comparativa de
  tiempos.
- `06-repositorio_remoto.md` — servicio con almacenamiento local y remoto:
  caché (`Microsoft.Extensions.Caching.Memory`), EF Core + SQLite, cliente
  HTTP tipado con Refit, errores con `Result` nativo (`union Result<T, E>`),
  Serilog,
  notificaciones con `System.Reactive`, `BackgroundService` de sincronización
  y tests con NUnit + Moq + FluentAssertions; opcional con Docker Compose
  (PostgreSQL y Redis).
- `07-desayuno-async.md` — el desayuno asíncrono: resolver el mismo problema
  con varios enfoques de concurrencia, medir tiempos y justificar las
  diferencias; entrega en GitHub (README público) más PDF en el aula virtual.

Cada práctica indica sus tecnologías en tabla con el paquete NuGet concreto y
su formato de entrega. No hay carpeta de prácticas de cursos anteriores
publicada (está excluida del repositorio).

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Patrones y arquitectura**: inyección de dependencias con contenedor
  (ciclos de vida), Service Locator como anti-patrón, repository, service,
  factory, decorator, Clean Architecture, patrón Result/ROP con union
  types nativos (`union Result<T, E>`) frente a excepciones, caché en
  varios niveles (cache-aside).
- **Librerías clave de las soluciones**: `Microsoft.Extensions.DependencyInjection`
  y `Scrutor` (registro por escaneo), `Refit` +
  `Refit.HttpClientFactory`, `System.Reactive`, CsvHelper,
  `Microsoft.Data.Analysis`, `Microsoft.Extensions.Caching.Memory`,
  EF Core (proveedores `Sqlite`, `Npgsql.EntityFrameworkCore.PostgreSQL`,
  `MongoDB.Driver`/`MongoDB.EntityFrameworkCore`), `Dapper`,
  `StackExchange.Redis`, Serilog (consola, fichero, hosting),
  `Microsoft.Extensions.Hosting` para servicios en segundo plano.
- **Cómo se testea**: framework **NUnit** (`NUnit`, `NUnit3TestAdapter`,
  `NUnit.Analyzers`, `Microsoft.NET.Test.Sdk`, `coverlet.collector`), mocks
  con **Moq**, aserciones con **FluentAssertions**, patrón **AAA**, tests de
  integración con **Testcontainers** (PostgreSQL, MongoDB, Redis). Cada
  solución de código lleva su proyecto de tests al lado con sufijo `.Tests`
  (p. ej. `soluciones/08-TestContainers/08-TestContainers.Tests/`).
- **Despliegue**: Dockerfile multi-stage y docker compose; el material advierte
  de `.dockerignore` y de no usar `COPY . .`.

### Proyecto asociado

El README de UD01 **no lista ningún proyecto integrador** (`get_unit` devuelve
la lista de proyectos vacía): no propongas proyectos de otras unidades como si
fueran de esta. El material de código de esta unidad son las soluciones de
clase en `soluciones/`:

- `01-InyeccionDependencias`, `02-DesayunoAsync`, `03-FicherosJsonCsv`,
  `04-PostgreSQL-Dapper-EFCore`, `05-MongoDB-Driver-EFCore`,
  `06-Redis-Cache`, `07-Refit`, `08-TestContainers`, `09-AccidentesMadrid`,
  `10-RepositorioRemoto`, `11-PatronesDiseno`, `12-Docker-HelloWorld`,
  `13-ProgramacionAsincrona`, `14-ReactividadRxNet`,
  `15-SincroniaVsAsyncronia`.

Cada solución trae su `README.md` (explica arquitectura, decisiones y cómo
ejecutarla) y, cuando toca, su proyecto `.Tests` y su `.slnx`.

### Transparencias de la unidad

En `Transparencias/DWES/` hay dos decks para esta unidad:

- `UD01-1.md` — «Parte 1: del clic del usuario al servidor que responde»:
  cubre los temas 01-10 con los RA/criterios de la unidad, arquitecturas
  (capas, microservicios, serverless, MVC, SOLID), HTTP/HTTPS con idempotencia
  y familias de códigos, APIs (REST, GraphQL, WebSocket, gRPC, SOAP, SSE,
  webhooks), servidores (Apache con sus comandos, Nginx, Tomcat, Kestrel),
  despliegue (Dockerfile multi-stage para ASP.NET Core, Compose, Docker vs
  Podman, Kubernetes, CI/CD) y seguridad (JWT, SQL injection, logs).
- `UD01-2.md` — «Parte 2: C# y .NET avanzado, del código al servicio de
  producción»: cubre los temas 11-25 con DI y Scrutor, patrones, LINQ/PLINQ,
  ficheros con `using`, Result (`Bind`/`Map`/`Ensure`/`Tap`), asincronía
  (`WhenAll`, `CancellationToken`, `Channel`, `ValueTask`), Rx.NET, Refit y
  Polly, configuración con User Secrets y `IOptions`, Serilog, EF Core con
  migraciones, PostgreSQL+Dapper, MongoDB, Redis con cache-aside, testing con
  NUnit/Moq/Testcontainers/Coverlet, Docker en dos etapas y seguridad (JWT con
  refresh rotado, BCrypt, CORS, CSRF).

Ambos decks terminan con mapa conceptual, guía de comandos, errores comunes y
checklist de supervivencia, y marcan avisos con bloques de advertencia/nota.

### Puntos de atención

De la tabla «Errores comunes a evitar» del resumen de la unidad (`25-resumen.md`)
y del material de clase:

- **Runtime async (.NET 11)**: en proyectos con async, activar en el
  `.csproj`: `<Features>$(Features);runtime-async=on</Features>`; en
  `net11.0` no hace falta `EnablePreviewFeatures`.
- **Asincronía**: siempre `await`, nunca `.Result`/`.Wait()`; nada de
  `async void` en servicios (usar `async Task`); pasar `CancellationToken`.
- **HTTP**: `HttpClient` directo causa *socket exhaustion* →
  `IHttpClientFactory`; CORS con orígenes concretos, nunca `AllowAnyOrigin()`.
- **Datos**: SQL parametrizado (nunca concatenación), `decimal` para dinero,
  `Include` de EF Core para evitar el problema N+1, `TryParse` en vez de
  `Parse`.
- **Secretos**: nada de credenciales en `appsettings.json` ni en git → User
  Secrets o variables de entorno.
- **Docker**: `.dockerignore` y evitar `COPY . .`; multi-stage build.
- **Logs**: configurar retención y rotación; no dejarlos crecer sin límite.
- **Recursos**: envolver en `using` los que implementan `IDisposable`.
- **Material no publicado**: existen carpetas locales que NO se suben al
  repositorio (`ejemplos/`, `docs/`, `apuntes/`, `evaluacion/`,
  `multimedia/` y prácticas de cursos anteriores). El agente no las verá por
  MCP: no las cites como rutas accesibles ni inventes su contenido.
- Si el alumno pide una regla que no está en los apuntes o soluciones,
  dilo explícitamente en vez de improvisar.

## RA de esta unidad

- **RA1**: Selecciona las arquitecturas y tecnologías de programación web en
  entorno servidor, analizando sus capacidades y características propias.

  - CCEE:
    - a) Se han caracterizado y diferenciado los modelos de ejecución de código
      en el servidor y en el cliente web.
    - b) Se han reconocido las ventajas que proporciona la generación dinámica
      de páginas.
    - c) Se han identificado los mecanismos de ejecución de código en los
      servidores web.
    - d) Se han reconocido las funcionalidades que aportan los servidores de
      aplicaciones y su integración con los servidores web.
    - e) Se han identificado y caracterizado los principales lenguajes y
      tecnologías relacionados con la programación web en entorno servidor.
    - f) Se han verificado los mecanismos de integración de los lenguajes de
      marcas con los lenguajes de programación en entorno servidor.
    - g) Se han reconocido y evaluado las herramientas y frameworks de
      programación en entorno servidor.
