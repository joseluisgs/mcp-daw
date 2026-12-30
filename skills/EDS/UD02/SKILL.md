---
name: EDS UD02
description: >
  Úsala cuando el alumno trabaje la UD02 del módulo EDS (Entornos de
  Desarrollo), titulada «Entornos de desarrollo», en el Técnico Superior en
  Desarrollo de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# EDS · UD02 — Entornos de desarrollo

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("eds-UD02")              → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="eds-UD02")    → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="eds-UD02")  → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="eds-UD02", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="eds-UD02"` en `search`): nada de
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
1. get_assessment(unit="eds-UD02")   → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

Apuntes en la raíz de la unidad:

- `01-introduccion-ide.md` — Qué es un IDE y su rol en el ciclo de vida;
  componentes esenciales: editor (resaltado, autocompletado, analizadores),
  compilador/intérprete, depurador, gestión de proyectos, terminal
  integrada, control de versiones, refactorización y plugins.
- `02-instalacion-herramientas.md` — Instalación de JDK y del SDK de .NET,
  de JetBrains Rider, IntelliJ IDEA, VS Code (con ReSharper), de Git y
  GitKraken, de fuentes y de la terminal Oh My Posh; creación de soluciones
  y proyectos con `dotnet` CLI (`.slnx`, `.csproj`) y gestión de paquetes
  NuGet.
- `03-anatomia-ides.md` — Filosofía JetBrains (consistencia de interfaz,
  terminal integrada), estructura de Rider e IntelliJ IDEA y estructura de
  VS Code (Activity Bar, tool windows, gutter, barra de estado).
- `04-configuracion-personalizacion.md` — Gestión de plugins/extensiones,
  personalización visual, dotfiles y configuración como código,
  sincronización entre dispositivos, snippets, canales de actualización y
  rollback.
- `05-operativa-basica.md` — Edición asistida (IntelliSense), refactorización,
  build/rebuild/clean, depuración (breakpoints, step over/into) e
  integración del control de versiones en el IDE.
- `06-atajos-teclado.md` — Atajos esenciales, intermedios y avanzados con
  tabla de referencia para JetBrains Rider, IntelliJ IDEA y VS Code, y
  mini-ejercicios de memoria muscular.
- `07-resumen.md` — Mapa conceptual, conceptos clave, checklist, errores
  comunes, glosario y ejercicios de repaso.

### Qué se practica y cómo se evalúa

Todo en `practicas/`, con capturas de pantalla como prueba obligatoria y
«formato de entrega» en cada fichero:

- `01-test.md` — Cuestionario tipo test de evaluación de entornos
  integrados de desarrollo (opción múltiple, sin solucionario publicado).
- `02-cuestionario.md` — Cuestionario de razonamiento (preguntas
  desarrolladas).
- `03-instalacion-configuracion.md` — Monta el entorno completo: plataformas
  base (SDK de .NET, JDK, Git, Oh My Posh), IDEs (Toolbox, Rider, IntelliJ
  IDEA Community, VS Code), configuración unificada de apariencia (tema,
  fuente Fira Code, ligaduras), instalación/desinstalación de plugins
  (Key Promoter X, extensión Python) y del sistema de actualizaciones —
  ambos marcados como CCEE b) y d) —, extensiones esenciales de VS Code,
  snippets, `.editorconfig`, y un script `setup.ps1` de instalación con
  `winget` y `code --install-extension`.
- `04-comparativa-ides.md` — Tablas de comparativa Rider/IntelliJ/VS Code
  (interfaz, edición, compilación y depuración, refactorización,
  dependencias y Git) rellenando atajos o marcando si la funcionalidad
  existe, más investigación de otros IDEs (Eclipse, NetBeans, Visual
  Studio, Xcode).
- `05-ejecutables.md` — Generación de ejecutables en varios entornos:
  C# en Rider, en VS Code y con `dotnet` CLI fuera de IDE; Java y Kotlin
  con IntelliJ y Gradle (JAR); y el mismo código compilado en dos entornos
  distintos (CCEE e y f), con tabla resumen de comandos y archivos
  generados.

Evaluación por entregas documentadas (PDF con capturas, tablas y scripts);
los propios enunciados remiten a los CCEE. No hay examen ni rúbrica
publicados: `evaluacion/` está en el `.gitignore` de la unidad y **no se
sirve por MCP**.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Kits y versiones que maneja la unidad**: SDK de .NET (proyectos C# con
  `dotnet new`/`build`/`run`/`publish`), JDK (proyectos Java con Gradle y
  `./gradlew build` → JAR), Kotlin/JVM con Gradle, Git y GitKraken.
- **IDEs**: JetBrains Rider como IDE principal, IntelliJ IDEA como
  secundario (Java/Kotlin) y VS Code como editor extensible; ReSharper en
  Rider y en VS Code; NuGet para paquetes .NET.
- **Personalización**: tema, Fira Code con ligaduras, Oh My Posh con Nerd
  Fonts, snippets, `.editorconfig`, dotfiles y Settings Sync.
- **Forma de testear**: esta unidad no publica código con tests ni
  frameworks de test: se «verifica» compilando y ejecutando en cada
  entorno y documentando con capturas (build, ejecutable, JAR). No
  atribuyas un framework de tests a esta unidad: di que no está en su
  material.

### Proyecto asociado

**Sin proyecto asociado.** El README no tiene sección de proyecto
integrador ni enlaza repositorios. Los ficheros `ejemplos/` de la unidad
contienen ejemplos comprimidos en varios lenguajes
(`ejemplos/EjemploCSharp.zip`, `EjemploJava.zip`, `EjemploJs.zip`,
`EjemploKotlin.zip`, `EjemploPhp.zip`, `EjemploTs.zip`); verifica su
presencia con `list_documents` antes de citarlos. No propongas ningún repo
externo como proyecto de la unidad.

### Transparencias de la unidad

`Transparencias/EDS/UD02.md` es el deck de clase: «Materiales de la unidad»
(con badge del repositorio `EntornosDesarrollo-02-2026-2027`), «RA2»,
índice de los puntos y desarrollo de cada uno (IDE, instalación, anatomía,
configuración, operativa, atajos, resumen) con «punto de partida» y
resumen por punto. El README de la unidad enlaza los vídeos (resumen,
montaje del entorno, JetBrains Rider) y la lista de reproducción del
módulo. Si `list_sources` no incluye el repo de transparencias, no cites
su ruta como accesible.

### Puntos de atención

- **Carpetas NO publicadas** (`.gitignore` de la unidad): `docs/`,
  `evaluacion/`, `multimedia/`. No las cites como accesibles por MCP.
- **Material propio SÍ publicado** que conviene recordar: `keymaps/` con
  las chuletas de atajos en PDF (Rider, IntelliJ, VS Code por plataforma) y
  `images/` con capturas de los IDE.
- Errores comunes que marca `07-resumen.md`: instalar el IDE antes que el
  SDK; confundir build y rebuild; depurar con `Console.WriteLine` en vez de
  breakpoints; instalar demasiados plugins; no sincronizar la
  configuración; ignorar las actualizaciones (canal Stable); no usar
  control de versiones; olvidar el `.editorconfig`; no conocer los atajos
  esenciales; confundir Rider (.NET) con IntelliJ (Java/Kotlin).
- Los CCEE van de a) a g): cita el criterio literal al evaluar.

## RA de esta unidad

**RA2**: Evalúa entornos integrados de desarrollo analizando sus
características para editar código fuente y generar ejecutables.

Criterios de evaluación (literales del README de la unidad):

- a) Se han instalado entornos de desarrollo, propietarios y libres.
- b) Se han añadido y eliminado módulos en el entorno de desarrollo.
- c) Se ha personalizado y automatizado el entorno de desarrollo.
- d) Se ha configurado el sistema de actualización del entorno de
  desarrollo.
- e) Se han generado ejecutables a partir de código fuente de diferentes
  lenguajes en un mismo entorno de desarrollo.
- f) Se han generado ejecutables a partir de un mismo código fuente con
  varios entornos de desarrollo.
- g) Se han identificado las características comunes y específicas de
  diversos entornos de desarrollo.
