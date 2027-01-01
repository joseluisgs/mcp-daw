---
name: PROG UD01
description: >
  Úsala cuando el alumno trabaje la UD01 «Introducción a la Programación Software»
  del módulo PROG (Programación, 1º de DAW) en el Técnico Superior en Desarrollo
  de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# PROG · UD01 — Introducción a la Programación Software

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
crees que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("prog-UD01")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="prog-UD01")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="prog-UD01") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="prog-UD01", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="prog-UD01"` en `search`): nada de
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
1. get_assessment(unit="prog-UD01")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

Ficheros `.md` en la raíz, con el README como índice:

- `01-que-es-programacion.md` — qué es programar, el algoritmo y sus
  características, pseudocódigo y sus representaciones (diagrama de flujo),
  estrategias de diseño (divide y vencerás, abstracción) y paradigmas
  (imperativo, estructurado, modular, POO, funcional, declarativo).
- `02-entorno-dotnet.md` — qué es .NET, instalación y verificación del SDK,
  la CLI (`dotnet new`, `build`, `run`, `sl`), **scripting en C# 15**
  (`dotnet run fichero.cs` sin proyecto), NuGet e IDEs.
- `03-soluciones-proyectos.md` — solución vs. proyecto, estructura de
  carpetas, `.slnx`, crear con la CLI y compilar/ejecutar/limpiar.
- `04-estructura-programa.md` — entrada → proceso → salida, sentencias,
  expresiones y bloques, **Top-Level Statements** frente a la estructura
  clásica, namespaces, `using static` y primer Hola Mundo.
- `05-tipos-datos.md` — tipos numéricos (enteros con y sin signo, decimales),
  otros tipos, tabla resumen, promoción de tipos, el error clásico del
  desbordamiento y valor frente a referencia.
- `06-variables-constantes-literales.md` — declarar y nombrar, ámbito y vida,
  null y tipos nullable (`?`, `is`), constantes (`const` frente a `readonly`),
  literales, enums, structs y tuplas.
- `07-operadores-expresiones.md` — aritméticos, asignación compuesta,
  relacionales, lógicos, leyes de De Morgan, ternario y coalescencia `??`,
  precedencia y su error silencioso.
- `08-conversiones-tipo.md` — implícitas y explícitas, casting con `checked`,
  `Parse`/`TryParse`/`Convert`/`ChangeType`/`as`, tabla de decisión y errores
  comunes.
- `09-entrada-salida.md` — `Console.Write`/`WriteLine`, concatenación e
  interpolación, alineación de strings, `Console.ReadLine` y otros métodos.
- `10-comentarios-documentacion.md` — tipos de comentarios, «comenta el
  porqué, no el qué», checklist antes de entregar y documentación XML.
- `11-resumen.md` — mapa conceptual, conceptos clave, errores comunes y
  herramientas.

### Qué se practica y cómo se evalúa

- `practicas/01-test.md` — test de conocimientos de opción múltiple en
  bloques: fundamentos, algoritmos y paradigmas, lenguajes, entorno .NET y
  estructura, tipos y variables, operadores/conversiones/E-S.
- `practicas/02-cuestionario.md` — cuestionario de razonamiento (algoritmo vs.
  programa, análisis de requisitos, paradigmas, sistema de tipos, constantes,
  precedencia, comentarios, nulos).
- `practicas/03-comparativa-lenguajes.md` — investigación comparada de Java,
  C#, Python y TypeScript: compilación, bytecode/CIL, JIT, JVM/CLR,
  transpilación y tabla comparativa. Es investigación; el código del curso es
  C#.
- `practicas/04-ejercicios.md` — batería de ejercicios en bloques (estructura
  del programa, variables y tipos, constantes y enums, entrada/salida,
  operadores, conversiones, lógicos y ternario, nulos y coalescencia, enums/
  structs/tuplas), con Top-Level Statements y ejecución
  `dotnet run tu_ejercicio.cs`.
- Instrucción transversal de las prácticas: **primero el diseño en papel,
  luego la codificación**.
- Evaluación por RA con los criterios del README (ver «RA de esta unidad»);
  la autocorrección se hace comparando con `soluciones/`. No hay carpeta de
  exámenes publicada en esta unidad.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Lenguaje**: C# 15 con Top-Level Statements, nullable habilitado,
  interpolación de cadenas, `using static`. Objetivo `net11.0` en los
  proyectos de ejemplo.
- **Sin librerías NuGet**: las soluciones de esta unidad no referencian
  paquetes externos (la instalación con NuGet se ve en la UD03).
- **Forma de testear**: no hay framework de tests en el material publicado;
  se prueba ejecutando (`dotnet run fichero.cs` o `dotnet run` del proyecto),
  leyendo la salida y comparando con la solución oficial. Las plantillas
  `dotnet new xunit`/`NUnit` solo se mencionan como posibilidad, no se usan.
- Soluciones en dos formas: ficheros `.cs` sueltos (scripting) y ejercicios
  completos como proyecto (`.slnx` + `.csproj` + `Program.cs`) — Pokémon,
  Steam, validación, monedas, puntuación, De Morgan, rangos, IVA, etc.

### Proyecto asociado

**Sin proyecto asociado.** El README de la unidad no enlaza ningún repositorio
de proyecto (ni Tienda ni AulaChat); el material se centra en apuntes,
prácticas y soluciones.

### Transparencias de la unidad

`Transparencias/PROG/UD01.md` (deck de la clase): abre con materiales de la
unidad y los RA/criterios, recorre el temario en el mismo orden
que los apuntes (qué es programación → entorno .NET → soluciones y proyectos →
estructura del programa → tipos de datos → variables y constantes → operadores
→ conversiones → entrada y salida → comentarios → resumen), y cierra con mapa
conceptual, errores comunes y checklist.

### Puntos de atención

- **Rutas no publicadas**: `.gitignore` de la unidad excluye `docs/`,
  `multimedia/`, `ejemplos/`, `upload.sh` y los ficheros de agentes: el agente
  NO puede leerlos por MCP; no los cites como accesibles (aunque existan en
  local). Sí son accesibles los apuntes `.md`, `README.md`, `practicas/`,
  `soluciones/`, `images/` y `presentaciones/`.
- El guion de la clase es C#: la comparativa con Java/Python/TypeScript es
  material de estudio, no código a proponer.
- Prioriza las convenciones que marcan los apuntes: comentarios que expliquen
  el porqué, `TryParse` en vez de `Parse` para entrada del usuario, `const`
  en mayúsculas para constantes y diseño previo en papel.

## RA de esta unidad

**RA1: Reconoce la estructura de un programa informático, identificando y
relacionando los elementos propios del lenguaje de programación utilizado.**

Criterios de evaluación (literales del README):

- a) Se han identificado los bloques que componen la estructura de un programa informático.
- b) Se han creado proyectos de desarrollo de aplicaciones.
- c) Se han utilizado entornos integrados de desarrollo.
- d) Se han identificado los distintos tipos de variables y la utilidad específica de cada uno.
- e) Se ha modificado el código de un programa para crear y utilizar variables.
- f) Se han creado y utilizado constantes y literales.
- g) Se han clasificado, reconocido y utilizado en expresiones los operadores del lenguaje.
- h) Se ha comprobado el funcionamiento de las conversiones de tipo explícitas e implícitas.
- i) Se han introducido comentarios en el código.
