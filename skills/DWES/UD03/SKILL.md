---
name: DWES UD03
description: >
  Úsala cuando el alumno trabaje la UD03 del módulo DWES, «Desarrollo de
  páginas web dinámicas en .NET», en el Técnico Superior en Desarrollo de
  Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw (list_sources →
  get_unit → list_outcomes → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# DWES · UD03 — Desarrollo de páginas web dinámicas en .NET

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("dwes-UD03")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="dwes-UD03")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="dwes-UD03") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="dwes-UD03", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="dwes-UD03"` en `search`): nada de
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
1. get_assessment(unit="dwes-UD03")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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
  y soluciones, compilar y ejecutar, paquetes NuGet, .NET tools, scaffolding.
- `01-razor-fundamentos.md` — de la web estática a la dinámica, el motor
  Razor (`.cshtml` a HTML), delimitadores y comentarios.
- `02-directivas-sintaxis.md` — directivas Razor, sintaxis, tipos de
  variables y operadores, ámbitos.
- `03-estructuras-control.md` — decisión, bucles y arrays en la interfaz.
- `04-funciones-metodos.md` — sacar lógica de la vista: `@functions`,
  lambdas, lo que NO existe en Razor.
- `05-layouts-partials-componentes.md` — layout maestro, vistas parciales,
  componentes de vista, `_ViewImports`.
- `06-taghelpers.md` — tag helpers: `asp-page`, recursos estáticos con
  huella, etiquetas condicionales, crear el tuyo.
- `07-mvc-arquitectura.md` — patrón MVC, flujo de una petición, separación
  de presentación, negocio y datos.
- `08-mvc-controladores.md` — rutas de acción, parámetros, resultados,
  ViewData/ViewBag/TempData, la vista que elige el controlador.
- `09-mvc-vistas-viewmodels.md` — ViewModels, POO al servicio de la vista,
  dónde acaba la lógica.
- `10-razorpages-fundamentos.md` — carpeta `Pages`, directiva `@page`,
  binomio página + PageModel.
- `11-razorpages-pagemodel-handlers.md` — handlers (`OnGet`/`OnPost`),
  resultados de página, varios handlers, async y antiforgery en los POST.
- `12-mvc-vs-razorpages.md` — comparativa, convivencia y migración entre las
  dos arquitecturas, tabla de decisión.
- `13-formularios-web.md` — anatomía y ciclo del formulario, alta en las dos
  visiones, generación dinámica, tag helpers de formulario.
- `14-model-binding.md` — model binding: tres fuentes de un valor, objetos
  complejos con prefijo, colecciones y casillas.
- `15-validaciones-seguridad.md` — validación en el servidor, mapa de
  ataques, XSS y escapado, CSRF y token doble, campos ocultos manipulables.
- `16-ficheros-almacenamiento.md` — subida de ficheros, servicio de
  almacenamiento, contra el path traversal, servir ficheros subidos.
- `17-estado-app.md` — HTTP olvida: ViewData/ViewBag, TempData, ModelState,
  estado compartido y sus reglas.
- `18-cookies-sesiones-cliente.md` — cookies, sesión, localStorage y reglas
  de seguridad.
- `19-autenticacion-identity.md` — ASP.NET Core Identity, autorización,
  claves de acceso, CSRF y XSS.
- `20-configuracion-entornos.md` — configuración y patrón de opciones,
  carpeta `Infrastructure`, secretos, central package management.
- `21-optimizacion-rendimiento.md` — caché en el servidor, compresión,
  infrastructure de rendimiento.
- `22-i18n-localizacion.md` — internacionalización con recursos `.resx`,
  detección de cultura, formatos culturales, selector de idioma.
- `23-herramientas-debug.md` — entorno de desarrollo, CLI, depuración en
  servidor y en navegador, registro y diagnóstico.
- `24-testing-documentacion.md` — pruebas unitarias con NUnit, pruebas de
  páginas con Playwright, documentación del código de presentación.
- `25-docker-despliegue.md` — contenedor de la aplicación, de la imagen a la
  nube, reglas de seguridad.
- `26-recursos-estaticos.md` — las tres vías para traer una librería
  externa, dónde va cada cosa, errores comunes.
- `27-resumen.md` — mapa conceptual, conceptos clave, errores comunes,
  checklist, glosario y ejercicios.

### Qué se practica y cómo se evalúa

Todo en `practicas/` (publicado):

- `01-test.md` — test de opción múltiple en dos partes (puntos 00-12 y
  puntos 13-25).
- `02-cuestionario.md` — cuestionario de investigación y desarrollo (I+D) con
  respuestas desarrolladas, mismo reparto.
- `03-practica-tienda-funkos.md` — «construcción de la tienda de Funkos» en
  dos visiones: diseño en papel, portada con Razor, layouts/parciales/
  componentes, tag helpers, la misma tienda con controladores MVC, la misma
  con Razor Pages, altas con formularios y model binding, validaciones y
  seguridad, foto del funko con ficheros, estado (visitas, avisos, cesta),
  dueños con Identity, configuración por entornos e `Infrastructure`,
  rendimiento, dos idiomas (i18n), herramientas/pruebas/documentación y
  despliegue. Tecnologías: ASP.NET Core (MVC y Razor Pages),
  `Microsoft.AspNetCore.Identity.EntityFrameworkCore`, EF Core en memoria,
  NUnit + FluentAssertions, Playwright (`Microsoft.Playwright`,
  `Microsoft.Playwright.NUnit`) para pruebas de página con navegador real,
  Docker; entrega con estructura `.slnx` indicada en el enunciado.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Patrones y arquitectura**: MVC y Razor Pages como arquitecturas de
  presentación, ViewModel, model binding, PRG (Post/Redirect/Get) con token
  antifalsificación, patrón de opciones (`IOptions`/`IOptionsMonitor`),
  configuración por responsabilidades en carpeta `Infrastructure`, estado
  (ViewData/TempData/ModelState) con sus reglas, Identity para autenticación,
  i18n con recursos.
- **Librerías clave de las soluciones** (de los `.csproj` de `soluciones/`):
  EF Core (`InMemory`, `Sqlite`, Npgsql/PostgreSQL), Identity
  (`Microsoft.AspNetCore.Identity.EntityFrameworkCore`), FluentValidation,
  `Microsoft.AspNetCore.Mvc.Testing`, caché con
  `Microsoft.Extensions.Caching.StackExchangeRedis`, Serilog, OAuth
  externos (Google, Microsoft Account, Twitter, GitHub),
  `Microsoft.Playwright`/`Microsoft.Playwright.NUnit`, NUnit + Moq +
  FluentAssertions + coverlet.
- **Cómo se testea**: **NUnit** con `Microsoft.NET.Test.Sdk` y
  `NUnit3TestAdapter`, mocks con **Moq**, aserciones con **FluentAssertions**,
  y pruebas E2E de navegador con **Playwright** en un proyecto dedicado. Las
  soluciones llevan el proyecto de tests al lado (`ProductosRazor.Test`,
  `ProductosWeb.Test`) y, en la solución de testing, un proyecto `E2E`
  separado (`ProductosWeb.Test.E2E` junto a `ProductosWeb.Mvc`,
  `ProductosWeb.RazorPages` y `ProductosWeb.Shared`).

### Proyecto asociado

El README lista un único proyecto integrador:

- **`TiendaDawWeb-NetCore`** («WalaDaw») — marketplace de segunda mano, «muestra
  didáctica de web dinámicas con .NET 10 y ASP.NET Core MVC y Razor Pages».
  Solución `TiendaDawWeb.slnx` con `TiendaDawWeb.Shared/` (núcleo: `Data/`,
  `Errors/`, `Exceptions/`, `Hubs/` con SignalR, `Infrastructures/`,
  `Mappers/`, `Middleware/`, `Models/`, `Services/` — carrito, email,
  favoritos, PDF, productos, compras, valoraciones… —, `Validators/`,
  `ViewModels/`), `TiendaDawWeb.Shared.Blazor/` (componentes Blazor
  reutilizables para el panel admin y valoraciones), `TiendaDawWeb.Mvc/`,
  `TiendaDawWeb.RazorPages/` y sus proyectos de tests
  (`TiendaDawWeb.Tests/`, `TiendaDawWeb.Tests.E2E/`). Patrones: capas con
  proyecto compartido, Identity con cookies + OAuth 2.0 + passkeys
  FIDO2/WebAuthn, Result con `CSharpFunctionalExtensions` (Railway Oriented
  Programming), FluentValidation, EF Core (SQLite en desarrollo / PostgreSQL
  en producción), caché en memoria y OutputCache, rate limiting,
  localización i18n, PDF con QuestPDF, gráficas con Blazor-ApexCharts.
  Librerías: `QuestPDF`, `SixLabors.ImageSharp`, `MailKit`,
  `AspNetCoreRateLimit`, `Blazor-ApexCharts`, `System.Reactive`, Serilog.
  Tests: NUnit + bUnit + Moq + FluentAssertions + Testcontainers en
  `TiendaDawWeb.Tests/` (carpetas `Controllers/`, `RazorPages/`, `Services/`,
  `Integration/TestContainers/`…); E2E con Playwright en
  `TiendaDawWeb.Tests.E2E/` (base `E2ETestBase.cs` y carpetas por área) y
  `Run-E2ETests.ps1`. Documentación en `doc/` (ficheros numerados, en inglés:
  architecture, controllers, razor pages, persistence, i18n, blazor, testing,
  docker, CI/CD…).

### Transparencias de la unidad

En `Transparencias/DWES/` hay un deck para esta unidad:

- `UD03.md` — «Del HTML estático a la página que responde a cada visita»:
  cubre los puntos del temario con avisos marcados con encabezados de
  advertencia: Razor no es JavaScript ni un intérprete, «las llaves que se
  comen la página», `@helper` no existe, «Todo string se escapa» (usar
  `Html.Raw` solo con HTML propio), sin `@page` no hay página, «Todo POST
  lleva su token», «la extensión no es el contenido» al validar ficheros,
  «En la página `Session` no existe». Incluye patrones PRG, ViewData vs
  ViewModel, rate limiting, `.resx`, central package management («una sola
  versión por paquete»), LibMan para librerías externas, Docker multi-stage
  (bueno/malo) y despliegue con GitHub Actions, más una guía literal de
  comandos `dotnet` (webapp/mvc/nunit/sln, EF, user-secrets, cobertura,
  `dotnet format`, docker).

### Puntos de atención

De la tabla «Errores comunes a evitar» del resumen (`27-resumen.md`) y del
material de clase:

- **Runtime async (.NET 11)**: en proyectos con async, activar en el
  `.csproj`: `<Features>$(Features);runtime-async=on</Features>`; en
  `net11.0` no hace falta `EnablePreviewFeatures`.
- `@model` en cada página: sin él la página se pinta y el handler no se
  ejecuta.
- Orden fijo de middleware: `UseAuthentication` antes de `UseAuthorization`.
- Passkey con `IdentitySchemaVersions.Version3` dentro de `AddIdentity`
  (`options.Stores.SchemaVersion`), si no el fallo llega tarde.
- Antifalsificación en todo formulario/Razor Pages (400 si falta el token).
- Cultura: `decimal` con punto falla en equipos en español →
  `CultureInfo.InvariantCulture` al parsear y `CultureInfo.CurrentCulture`
  en formatos de moneda; textos localizables en `.resx`, nunca incrustados.
- `IOptions<T>` solo para valores de arranque; `IOptionsMonitor<T>` cuando
  deben recargar; output cache solo en lecturas públicas (invalidar al
  escribir y cachear por usuario si hay datos personales).
- Secretos fuera de `appsettings.json`; página de error detallada solo en
  `Development`; leer los avisos del build (CS8602) como errores.
- Docker: `.dockerignore` con `bin`, `obj` y fuentes; multi-stage; credenciales
  en secretos del flujo, nunca en el YAML.
- Playwright instalado con el script del propio proyecto para que las
  versiones cuadren.
- **Material no publicado**: `docs/`, `multimedia/`, `back/` y `ejemplos/` no
  están en el repositorio: no los cites como accesibles por MCP ni inventes
  su contenido. En los proyectos Tienda, `bin/`, `obj/`, `TestResults/`,
  capturas (`.png`, `.mp4`) e informes E2E no se suben.

## RA de esta unidad

- **RA2**: Escribe sentencias ejecutables por un servidor web reconociendo y
  aplicando procedimientos de integración del código en lenguajes de marcas.

  - CCEE:
    - a) Se han reconocido los mecanismos de generación de páginas web a
      partir de lenguajes de marcas con código embebido.
    - b) Se han identificado las principales tecnologías asociadas.
    - c) Se han utilizado etiquetas para la inclusión de código en el lenguaje
      de marcas.
    - d) Se ha reconocido la sintaxis del lenguaje de programación que se ha
      de utilizar.
    - e) Se han escrito sentencias simples y se han comprobado sus efectos en
      el documento resultante.
    - f) Se han utilizado directivas para modificar el comportamiento
      predeterminado.
    - g) Se han utilizado los distintos tipos de variables y operadores
      disponibles en el lenguaje.
    - h) Se han identificado los ámbitos de utilización de las variables.

- **RA3**: Escribe bloques de sentencias embebidos en lenguajes de marcas,
  seleccionando y utilizando las estructuras de programación.

  - CCEE:
    - a) Se han utilizado mecanismos de decisión en la creación de bloques de
      sentencias.
    - b) Se han utilizado bucles y se ha verificado su funcionamiento.
    - c) Se han utilizado matrices (arrays) para almacenar y recuperar
      conjuntos de datos.
    - d) Se han creado y utilizado funciones.
    - e) Se han utilizado formularios web para interactuar con el usuario del
      navegador web.
    - f) Se han empleado métodos para recuperar la información introducida en
      el formulario.
    - g) Se han añadido comentarios al código.

- **RA4**: Desarrolla aplicaciones web embebidas en lenguajes de marcas
  analizando e incorporando funcionalidades según especificaciones.

  - CCEE:
    - a) Se han identificado los mecanismos disponibles para el mantenimiento
      de la información que concierne a un cliente web concreto y se han
      señalado sus ventajas.
    - b) Se han utilizado mecanismos para mantener el estado de las
      aplicaciones web.
    - c) Se han utilizado mecanismos para almacenar información en el cliente
      web y para recuperar su contenido.
    - d) Se han identificado y caracterizado los mecanismos disponibles para
      la autentificación de usuarios.
    - e) Se han escrito aplicaciones que integren mecanismos de
      autentificación de usuarios.
    - f) Se han utilizado herramientas y entornos para facilitar la
      programación, prueba y depuración del código.

- **RA5**: Desarrolla aplicaciones web identificando y aplicando mecanismos
  para separar el código de presentación de la lógica de negocio.

  - CCEE:
    - a) Se han identificado las ventajas de separar la lógica de negocio de
      los aspectos de presentación de la aplicación.
    - b) Se han analizado y utilizado mecanismos y frameworks que permiten
      realizar esta separación y sus características principales.
    - c) Se han utilizado objetos y controles en el servidor para generar el
      aspecto visual de la aplicación web en el cliente.
    - d) Se han utilizado formularios generados de forma dinámica para
      responder a los eventos de la aplicación web.
    - e) Se han identificado y aplicado los parámetros relativos a la
      configuración de la aplicación web.
    - f) Se han escrito aplicaciones web con mantenimiento de estado y
      separación de la lógica de negocio.
    - g) Se han aplicado los principios y patrones de diseño de la
      programación orientada a objetos.
    - h) Se ha probado y documentado el código.
