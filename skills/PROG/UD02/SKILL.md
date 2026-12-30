---
name: PROG UD02
description: >
  Úsala cuando el alumno trabaje la UD02 «Programación Estructurada y Modular»
  del módulo PROG (Programación, 1º de DAW) en el Técnico Superior en Desarrollo
  de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# PROG · UD02 — Programación Estructurada y Modular

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
crees que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("prog-UD02")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="prog-UD02")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="prog-UD02") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="prog-UD02", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="prog-UD02"` en `search`): nada de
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
1. get_assessment(unit="prog-UD02")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

- `01-introduccion.md` — el paradigma estructurado y modular como base de los
  avanzados, del caos al orden (analogía de la empresa), conexión con la UD01,
  principios DRY y SRP, mapa de la unidad.
- `02-programacion-estructurada.md` — teorema de la programación estructurada
  y las tres estructuras; secuencia, `if`/`if-else`/`if-else if-else`, `switch`
  y expresión `switch` moderna, control de nulos (`is not null`, pattern
  matching `is { }`), ternario, `??` y `??=`; bucles `while`, `do-while`, `for`,
  banderas, centinela, anidados, `break`/`continue`, bucle infinito; `Random`
  y el «esqueleto universal del simulador» con `Thread.Sleep`; depuración con
  el depurador, con impresión de mensajes y con **aserciones (`Debug.Assert`)**.
- `03-programacion-modular.md` — divide y vencerás; funciones vs.
  procedimientos, documentación XMLDoc; parámetros: valor, `ref`, `out`, `in`,
  tuplas, enums y structs como parámetro/retorno, por defecto, opcionales y
  nombrados, sobrecarga; early return y guard clauses; recursividad y su
  condición de parada; espacios de nombres y `using`.
- `04-control-excepciones.md` — qué es una excepción, `throw`, `try-catch`,
  peligros (estado inconsistente, catch vacíos, burbujeo), `finally`,
  `using` statements, orden de captura y filtros `when`; **prevención con `if`
  como regla de oro**, `TryParse` frente a `Parse`, árbol de excepciones de
  .NET, crear excepciones propias, checked/unchecked y comparación Java/C#.
- `05-resumen.md` — mapa conceptual, conceptos clave, errores comunes y
  checklist.

### Qué se practica y cómo se evalúa

- `practicas/00-rubrica-simulacro-examen.md` — rúbrica de autocorrección
  guiada del simulacro: método de corrección paso a paso, reglas de puntuación
  (criterio entero, suma por bloques, penalizaciones al final, decimales) y
  los dos ejercicios del simulacro puntuados criterio a criterio. **Ojo**: la
  rúbrica apunta a soluciones de `ejemplos/`, carpeta NO publicada; el material
  visible equivalente está en `soluciones/`.
- `practicas/01-test.md` — test de opción múltiple en bloques: introducción y
  fundamentos, programación estructurada, modular y flujo avanzado, excepciones
  y aserciones.
- `practicas/02-cuestionario.md` — cuestionario de razonamiento: teorema
  estructurado, `switch` vs `if`, ambigüedad del `else`, `do-while`, variable
  de control del `for`, banderas y centinela, `goto`, modularidad, paso por
  valor/referencia, efectos laterales, `ref` vs `out`, early return,
  sobrecarga, excepciones y `assert`.
- `practicas/03-practicas_estructurada.md` — batería de ejercicios
  estructurados en bloques (secuencias, condicionales múltiples y ternario,
  bucles…), con Top-Level Statements.
- `practicas/04-practicas_modular.md` — batería modular: funciones con retorno,
  procedimientos, `ref`, `out`, parámetros por defecto, sobrecarga, `Random`,
  validación con excepciones y XMLDoc.
- `practicas/05-preparacion-examen.md` — tres enunciados completos de examen:
  **Simulador de vuelo** (piloto automático con contratos exactos de módulos:
  por valor, en el origen, `out`, excepción), **Batalla de Piedra, Papel o
  Tijera** (modularización y SRP) y **Reloj digital** (validación de entradas).
- Instrucción transversal: **primero el diseño en papel, luego la
  codificación**.
- Evaluación por RA3 con los criterios del README; el simulacro se autocorrige
  con la rúbrica. Los exámenes y correcciones están en `evaluacion/`, carpeta
  NO publicada.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Lenguaje**: C# 14 con Top-Level Statements; scripting
  (`dotnet run ejercicio.cs`) o proyecto; `Random`, `Thread.Sleep`, XMLDoc.
- **Sin librerías NuGet**: las soluciones de esta unidad son ficheros `.cs`
  puros (estructurada, modular, tragaperras, cambio, primos, reloj digital,
  fizzbuzz, barra de progreso…).
- **Forma de testear**: no hay framework de tests publicado; se prueba
  ejecutando, con el depurador, con impresión de mensajes y con aserciones
  `Debug.Assert` (criterio de evaluación de la unidad). La comparación con
  `soluciones/` y la rúbrica de autocorrección son el método de corrección.

### Proyecto asociado

**Sin proyecto asociado.** El README de la unidad no enlaza ningún repositorio
de proyecto; el material se centra en apuntes, prácticas y soluciones.

### Transparencias de la unidad

`Transparencias/PROG/UD02.md` (deck de la clase): materiales y RA/criterios,
índice del temario, y luego Introducción (paradigma, DRY/SRP), Programación
estructurada (teorema, condicionales, nulos, pattern matching, ternarios,
bucles, banderas/centinela, `Random`, simuladores, depuración y aserciones),
Programación modular (DAC, funciones/procedimientos, XMLDoc, parámetros
`ref`/`out`/`in`, tuplas, sobrecarga, early return, recursividad), Control de
excepciones (throw/try-catch/finally, prevención, TryParse, árbol de
excepciones) y Resumen (mapa, errores comunes, checklist).

### Puntos de atención

- **Rutas no publicadas**: `.gitignore` excluye `multimedia/`, `docs/`,
  `ejemplos/`, `evaluacion/`, la ofimática (`*.pptx`, `*.docx`, `*.pdf` salvo
  `presentaciones/*.pdf`) y los ficheros de agentes: no los cites como
  accesibles por MCP. Sí son accesibles los apuntes `.md`, `README.md`,
  `practicas/`, `soluciones/`, `images/` y `presentaciones/`.
- La rúbrica del simulacro cita ficheros de `ejemplos/` (no publicados): si el
  alumno los pide, di que no están disponibles y apunta a `soluciones/`.
- Reglas de la unidad que hay que respetar al proponer código: **prevenir con
  `if` antes que reaccionar con `try-catch`**, nunca catch vacíos, comentarios
  que expliquen el porqué, diseño previo en papel y contratos de módulos tal
  como los fija el enunciado (por valor, `ref`, `out`).

## RA de esta unidad

**RA3: Escribe y depura código, analizando y utilizando las estructuras de
control del lenguaje.**

Criterios de evaluación (literales del README):

- a) Se ha escrito y probado código que haga uso de estructuras de selección.
- b) Se han utilizado estructuras de repetición.
- c) Se han reconocido las posibilidades de las sentencias de salto.
- d) Se ha escrito código utilizando control de excepciones.
- e) Se han creado programas ejecutables utilizando diferentes estructuras de control.
- f) Se han probado y depurado los programas.
- g) Se ha comentado y documentado el código.
- h) Se han creado excepciones.
- i) Se han utilizado aserciones para la detección y corrección de errores durante la fase de desarrollo.
