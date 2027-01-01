---
name: DWES UD04
description: >
  Úsala cuando el alumno trabaje la UD04 del módulo DWES, «Desarrollo de
  aplicaciones web híbridas y componentes de servidor en .NET», en el Técnico
  Superior en Desarrollo de Aplicaciones Web. Obliga a consultar el servidor
  MCP mcp-daw (list_sources → get_unit → list_outcomes → list_documents →
  search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer código y a no inventar reglas fuera del
  material del profesor. Resume la radiografía de la unidad: temario,
  prácticas, patrones, librerías, forma de testear y proyectos asociados.
---

# DWES · UD04 — Desarrollo de aplicaciones web híbridas y componentes de servidor en .NET

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("dwes-UD04")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="dwes-UD04")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="dwes-UD04") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="dwes-UD04", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="dwes-UD04"` en `search`): nada de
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
1. get_assessment(unit="dwes-UD04")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

- `00-comandos.md` — guía de supervivencia de la CLI de .NET: crear proyectos,
  compilar y ejecutar, paquetes NuGet, .NET tools y paquetes de cliente con
  LibMan y npm.
- `01-arquitectura-de-componentes-web-y-redireccion-de-ejecucion.md` — del
  documento HTML al componente: dónde corre el código (servidor, cliente,
  híbrido), quién pinta y quién ejecuta, ciclo de petición de componente,
  criterios de elección entre arquitecturas.
- `02-modelo-unificado-blazor.md` — Razor en páginas/controladores vs Razor en
  componentes; el modelo unificado de Blazor en .NET 11 con un solo proyecto y
  varios modos de interactividad, prerender y scripts, cuándo elegir cada modo.
- `03-anatomia-del-componente.md` — plantilla, estado, comportamiento,
  renderizado (por qué se vuelve a pintar), parámetros y ciclo de vida
  (`OnInitialized`, `Dispose`).
- `04-componentes-reutilizables.md` — composición: `[Parameter]`,
  `EventCallback`, huecos de contenido con `RenderFragment`, `@key`, reglas
  padre-hijo.
- `05-enlazado-datos-eventos.md` — `@bind` en un sentido y en dos, eventos
  `@on…`, modificación dinámica de la estructura, expresiones C# en la
  plantilla.
- `06-enrutamiento-maquetas-navegacion.md` — directiva `@page`, enrutador con
  parámetros, `NavLink` y `NavigationManager`, maquetas con `@layout`,
  consultas en la URL y 404.
- `07-blazor-servidor-circuitos-signalr.md` — circuitos, SignalR en cada
  dirección, desconexiones y estado perdido, coste y límites del modo
  servidor.
- `08-blazor-webassembly-cliente.md` — arranque en el navegador, prerender,
  consumo de APIs desde componentes, tamaño de descarga, caché, PWA y modo
  sin conexión.
- `09-convivencia-componentes.md` — embeber componentes en páginas Razor y
  vistas de controlador (Tag Helpers de componentes, `HeadOutlet`),
  estrategia de migración por partes, aviso CS0246.
- `10-formularios-validacion.md` — `EditForm`, validación en cliente y en el
  servidor (la que cuenta), mensajes/resumen/foco, subida de ficheros,
  `EditContext`.
- `11-interoperabilidad-javascript.md` — `IJSRuntime` en ambos sentidos,
  módulos de JavaScript y librerías de terceros, precauciones con prerender y
  errores.
- `12-estado-multinivel-store.md` — cascada (`CascadingValue`), límites de la
  cascada profunda, store central (contrato → store → registro → componente);
  caso AulaChat.
- `13-terceros-en-la-interfaz.md` — mashups: llamadas a API externa desde un
  componente, varias fuentes en una pantalla, caso AulaChat con avatares de
  DiceBear, claves, límites de uso y CORS.
- `14-hibridos-mashups-huespedes.md` — qué significa híbrido, biblioteca de
  componentes compartida, qué aporta cada huésped, decisiones que sobreviven
  al cambio de huésped.
- `15-blazor-hibrido-escritorio.md` — BlazorWebView: proyecto WPF y
  arranque, compartir la biblioteca con la web, recursos estáticos del
  huésped, caso AulaChat (tercer cliente).
- `16-autenticacion-componentes.md` — de Identity a los componentes,
  contenido según usuario, `AuthorizeView`/`AuthorizeRouteView`, tokens para
  el cliente sin sesión en el servidor.
- `17-pruebas-depuracion.md` — qué probar en un componente, montarlo y
  comprobar salida, servicios falsos, pruebas de la store, tres frentes de
  depuración.
- `18-rendimiento-componentes.md` — renderizados de más, `Virtualize`,
  carga diferida, poda y AOT, caché de datos y suscripciones.
- `19-documentacion-despliegue.md` — documentar componentes, accesibilidad en
  la plantilla, catálogo de componentes, `dotnet publish` de los modos,
  huésped de escritorio y despliegue Docker/nube.
- `20-resumen.md` — mapa conceptual, conceptos clave, errores comunes,
  checklist, glosario y ejercicios.

### Qué se practica y cómo se evalúa

Todo en `practicas/` (publicado):

- `01-test.md` — test de opción múltiple en dos partes (puntos 00-10 y
  puntos 11-20).
- `02-cuestionario.md` — cuestionario de investigación y desarrollo (I+D) con
  respuestas desarrolladas, mismo reparto.
- `03-practica-cliente-funkos.md` — «construcción del cliente de Funkos con
  Blazor»: diseño en papel, proyectos y elección de modos de
  interactividad, listado y tarjeta con estado, buscador y alta con
  enlazado, rutas/menú/maqueta, fábrica a elegir (circuito o descarga),
  formularios validados con imagen, interoperabilidad con el navegador,
  favoritos con store central, servicios de terceros en pantalla, biblioteca
  con ventana de escritorio (BlazorWebView), dueños del catálogo con
  Identity, pruebas de verdad, rendimiento medido, documentación,
  accesibilidad y entrega. Tecnologías: .NET 11 + Blazor con el modelo
  unificado de modos, Identity incluida con la plantilla `-au Individual`,
  repositorio en memoria, `System.Reactive` para la store, **bUnit** + NUnit
  + FluentAssertions + Moq para pruebas de componentes y stores, LibMan
  (`Microsoft.Web.LibraryManager.Cli`) para librerías del cliente,
  `Microsoft.AspNetCore.Components.WebView.Wpf` para el huésped WPF.

La carpeta `soluciones/` de esta unidad está **vacía** en el repositorio: el
material de código de la unidad son los proyectos asociados.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Patrones y arquitectura**: componente con plantilla/estado/comportamiento,
  comunicación padre-hijo con `[Parameter]`/`EventCallback`/`RenderFragment`,
  `@key` para listas, enrutamiento y layout, circuitos SignalR vs
  WebAssembly, convivencia por capas, store central con Rx.NET,
  mashup con plan B, biblioteca de componentes compartida por huéspedes
  (web, WPF), autorización con `AuthorizeView`/`AuthorizeRouteView`.
- **Librerías**: Blazor (`.NET 11`, C# 15), `System.Reactive` (stores y
  observables), bUnit (`bunit`) con NUnit + FluentAssertions + Moq,
  LibMan/npm para librerías de cliente, `Microsoft.AspNetCore.Components.WebView.Wpf`
  (huésped de escritorio), `Microsoft.AspNetCore.Components.WebAssembly`,
  `Microsoft.AspNetCore.SignalR.Client`.
- **Cómo se testea**: **bUnit** para montar componentes y simular eventos con
  dobles de servicios (Moq), **NUnit** como runner, pruebas de las stores y
  pruebas de rendimiento/depuración según el apunte `17-pruebas-depuracion.md`
  y el enunciado de la práctica («pruebas de verdad»).

### Proyecto asociado

El README lista dos proyectos:

- **Cliente web de la Tienda** (`TiendaDawApi-NetCore`, dentro de la carpeta
  `TiendaApi.Clients/ClientBlazor`) — cliente Blazor WebAssembly del monolito
  de la UD02, con sus propios `ClientBlazor.Tests` (bUnit) y
  `ClientBlazor.E2E` (Playwright); consumidor de las APIs y de los clientes
  JS de GraphQL/SignalR/WebSocket del mismo repositorio.
- **`AulaChatNet`** (repo `AulaChat`) — «chat en tiempo real para el aula con
  .NET 11, SignalR y Rx.NET, con el historial persistido en SQLite», con
  estética de Discord y clientes para terminal, web (Blazor) y escritorio
  (WPF); errores de dominio con `Result` nativo (`union Result<T, E>`).
  Solución `AulaChatNet.slnx`: `AulaChatNet.Server` (ASP.NET Core +
  SignalR, hub `/hubs/chat`, `GET /estadisticas`, `Hubs/`, `Services/`,
  `Persistencia/` con patrón repositorio y escritura *write-behind* por
  `Channel`, `Infrastructures/` con extensiones de arranque), `AulaChatNet.Shared`
  (DTOs, constantes del hub, operadores Rx, sin dependencias),
  `AulaChatNet.Client.Blazor.Components` (Razor Class Library con componentes,
  stores reactivas y CSS/JS), `AulaChatNet.Client.Web` (host WebAssembly),
  `AulaChatNet.Client.Terminal` (Spectre.Console) y `AulaChatNet.Client.Wpf`
  (Blazor Hybrid con `BlazorWebView`), cada uno de código con su proyecto
  `.Tests` hermano. Librerías (CPM en `Directory.Packages.props`):
  `Microsoft.AspNetCore.SignalR.Client`, `System.Reactive`, Serilog,
  EF Core + Sqlite, `Microsoft.AspNetCore.Components.WebAssembly`,
  `Microsoft.AspNetCore.Components.WebView.Wpf`, `H.NotifyIcon.Wpf`,
  Spectre.Console; tests con NUnit + FluentAssertions + Moq + bUnit +
  `Microsoft.Reactive.Testing`, `TreatWarningsAsErrors` y documentación XML
  obligatorios. Documentación en `docs/` (guiones numerados: arquitectura del
  servidor, clientes, persistencia, mensajes privados, escritura en vivo,
  reacciones, control de ráfagas, menciones, historial paginado, editar y
  borrar, cliente de escritorio).

### Transparencias de la unidad

En `Transparencias/DWES/` hay un deck para esta unidad:

- `UD04.md` — «Componentes interactivos y reactivos que se ejecutan en
  cualquier sitio»: cubre WebAssembly como tecnología (no framework) y la
  comparativa con Vue/Angular/React, «un modelo, cuatro modos» de
  interactividad con prerender («el modo no es un premio, es una factura»),
  anatomía del componente (`[Parameter]`, `@inject` «pide, no crees»,
  `Dispose`), comunicación padre-hijo (`EventCallback`, `ChildContent` con
  contexto, `@key`, estilos aislados `.razor.css`), enrutamiento, circuitos
  SignalR («la factura del modo servidor»), WebAssembly con PWA, convivencia
  («embeber no es migrar», aviso CS0246), formularios con `EditForm`,
  interop JS («por gesto, no por paso»), estado en cascada y store
  (patrón contrato → store → registro → componente), terceros («la clave
  nunca en el navegador», OAuth canjeado en el servidor, LibMan), híbrido
  («híbrido no es WebAssembly», WPF con `BlazorWebView` y SDK de Razor),
  seguridad (`AuthorizeRouteView` «adornar no es proteger»), testing con
  bUnit, rendimiento (`ShouldRender`, `Virtualize`, AOT), publicación y una
  tabla de errores comunes.

### Puntos de atención

De la tabla «Errores comunes a evitar» del resumen (`20-resumen.md`) y del
material de clase:

- **Runtime async (.NET 11)**: en proyectos con async, activar en el
  `.csproj`: `<Features>$(Features);runtime-async=on</Features>`; en
  `net11.0` no hace falta `EnablePreviewFeatures`.
- Cada pantalla necesita `@page`; sin directiva de ruta no se puede pedir en
  la barra de direcciones.
- Componente embebido que no obedece: falta `MapBlazorHub` o el script en la
  maqueta (comprobar el orden al arrancar; si no se ve, revisar el aviso
  CS0246).
- El estado no vive solo en el circuito (F5 es un circuito nuevo): persistir
  lo que importa; no cambiar estado dentro de `OnAfterRender` (bucle de
  pintadas); liberar suscripciones con `Dispose`/`DisposeAsync`.
- Proyecto WPF con `Microsoft.NET.Sdk.Razor` y TFM con versión de Windows
  (con SDK plano la ventana sale en blanco).
- Validar también en el servidor (el cliente es manipulable) y responder
  **422**; claves de terceros nunca en el navegador (servidor o user-secrets).
- `@key` en toda lista que cambia; interop solo en `OnAfterRender` con
  `primerPintado` (en prerender no hay navegador); la biblioteca pide
  configuración por interfaz, no la guarda; elementos nativos (`button`),
  nunca `div` con `@onclick`.
- **Material no publicado**: `multimedia/`, `docs/`, `apuntes/`,
  `evaluacion/`, `ejemplos/`, `back/` e `indice.md` no se suben al
  repositorio: no los cites como accesibles por MCP ni inventes su contenido.
  En AulaChatNet, `AGENTS.md` y `prompt.md` (convenciones de estilo) y la
  carpeta `Data/` con la base SQLite no se publican.

## RA de esta unidad

- **RA8** (enunciado y criterios tal como los lista el README de la unidad;
  coinciden con el RA8 de la guía del módulo):

  - CCEE:
    - a) Se han identificado las diferencias entre la ejecución de código en
      el servidor y en el cliente web.
    - b) Se han reconocido las ventajas de unir ambas tecnologías en el
      proceso de desarrollo de programas.
    - c) Se han identificado las tecnologías y frameworks relacionados con la
      generación por parte del servidor de páginas web con código embebido.
    - d) Se han utilizado estas tecnologías y frameworks para generar páginas
      web que incluyan interacción con el usuario.
    - e) Se han utilizado estas tecnologías y frameworks para generar páginas
      web que incluyan verificación de formularios.
    - f) Se han utilizado estas tecnologías y frameworks para generar páginas
      web que incluyan modificación dinámica de su contenido y su estructura.
    - g) Se han aplicado estas tecnologías y frameworks en la programación de
      aplicaciones web.

- **RA9**: Desarrolla aplicaciones web híbridas seleccionando y utilizando
  tecnologías, frameworks servidor y repositorios heterogéneos de información.

  - CCEE:
    - c) Se ha diseñado y programado una aplicación híbrida que recupere y
      procese información de repositorios existentes.
    - d) Se han creado repositorios específicos de información a partir de la
      información almacenada en repositorios existentes.
    - f) Se han programado servicios y aplicaciones web híbridas que combinen
      funcionalidades y código proporcionado por terceros.
    - h) Se han probado, depurado y documentado las aplicaciones generadas.
