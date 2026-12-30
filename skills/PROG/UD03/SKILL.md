---
name: PROG UD03
description: >
  Úsala cuando el alumno trabaje la UD03 «Almacenamiento estático y cadenas»
  del módulo PROG (Programación, 1º de DAW) en el Técnico Superior en Desarrollo
  de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# PROG · UD03 — Almacenamiento estático y cadenas

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
crees que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("prog-UD03")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="prog-UD03")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="prog-UD03") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="prog-UD03", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="prog-UD03"` en `search`): nada de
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
1. get_assessment(unit="prog-UD03")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

- `01-introduccion-arrays.md` — características de los arrays (contigüidad,
  homogeneidad, tamaño fijo), indexación basada en cero vs. uno, `string[] args`
  y la localidad de referencia como secreto de la velocidad.
- `02-arrays-unidimensionales.md` — creación, valores por defecto y nulos,
  `.Length`, recorridos `for`/`foreach`, arrays como tipo de referencia (alias,
  `ref` e `in`), copia superficial y profunda, `params`, identidad vs.
  igualdad, redimensionar con `Array.Copy`, `Clone()` y `Array.Resize`, arrays
  de tuplas, enums y structs.
- `03-arrays-multidimensionales.md` — matriz rectangular vs. escalonada
  (jagged), memoria contigua, recorrido con bucles anidados, alias y copia
  profunda (con `Clone()` insuficiente en escalonadas), recorrer por filas
  (rápido) o columnas (lento) y la caché, matrices de enums y structs.
- `04-doble-bufer.md` — técnica de doble búfer y swap de referencias para
  propagación de estado sin parpadeo, con la analogía del pintor y el
  problema del *tearing* en desarrollo web.
- `05-cadenas-texto.md` — `string` inmutable de tipo de referencia, paso con
  `ref`/`in`, acceso y recorrido, métodos del día a día (`Trim`, `ToUpper`,
  `ToLower`, `Split`, `Join`), `+` en bucle frente a `StringBuilder`,
  interning, formato `F2`/`N2`/`C2` con `CultureInfo` y fechas.
- `06-expresiones-regulares.md` — metacaracteres, alternancia y negación,
  `Regex` con `@""`, `IsMatch`, `Match`/`Matches`, grupos de captura,
  `Replace`, tabla de patrones y la codicia de `+`/`*` con anclaje `^`/`$`.
- `07-ordenacion-busqueda.md` — notación Big O, estabilidad, burbuja,
  selección, inserción, Shell, QuickSort y Merge Sort, búsqueda lineal y
  binaria (iterativa y recursiva), comparativa y métodos estándar de C#.
- `08-instalacion-librerias.md` — NuGet (`dotnet add package`, `nuget.config`,
  en Rider), qué es un log y sus niveles, `Microsoft.Extensions.Logging`,
  **Serilog** (logging estructurado) y **Spectre.Console** (consolas con
  estilo), comparadas, y errores comunes de instalación.
- `09-resumen.md` — mapa conceptual, conceptos clave, errores comunes y
  checklist.

### Qué se practica y cómo se evalúa

- `practicas/01-test.md` — test de opción múltiple: arrays (introducción y
  unidimensionales, multidimensionales y doble búfer), cadenas, expresiones
  regulares, ordenación y búsqueda.
- `practicas/02-cuestionario.md` — cuestionario de razonamiento: indexación
  cero y cálculo de memoria, contigüidad y localidad, inmutabilidad del
  tamaño, clonación profunda, doble búfer, inmutabilidad de strings y
  `StringBuilder`, anclaje en Regex, comparativa de ordenaciones O(n²) y
  búsqueda binaria, notación Big O.
- Baterías de ejercicios: `03-arrays-unidimensionales.md` (recorridos,
  búsqueda lineal/binaria, burbuja, selección, capicúa, rotaciones),
  `04-arrays-multi.md` (matrices, diagonales, transposición, rotación 90º),
  `05-cadenas.md` (métodos de `string`, palíndromos, formato, Regex).
- Prácticas-proyecto:
  - `06-fmm.md` — Forest-Fire Model con doble búfer obligatorio, constantes
    del sistema y funciones con contrato (`cloneMatrix`, `initForest`…).
  - `07-cine.md` — CINE-DAW: sala de cine con matrices, argumentos de línea
    de comandos con validación estricta de errores, estados de butaca y
    coordenadas mixtas.
  - `08-comprimir-descomprimir.md` — compresión/descompresión Run-Length
    Encoding sobre `int[]`.
  - `09-the-walking-daw.md` — simulación de propagación con doble búfer y
    parámetros por línea de comandos.
- Instrucción transversal: **primero el diseño en papel, luego la
  codificación**.
- Evaluación por RA6 con los criterios del README; los exámenes y entregas
  están en `evaluacion/`, carpeta NO publicada.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Lenguaje**: C# 14 con Top-Level Statements; objetivo `net10.0` en los
  proyectos de `soluciones/`.
- **Librerías NuGet** (las primeras del módulo, con el tema de NuGet): paquetes
  usados en las soluciones — `Spectre.Console`, `Serilog.Sinks.Console`,
  `Serilog.Sinks.File`, `Microsoft.Extensions.Logging.Console`. Instalación y
  configuración explicadas en el apunte `08-instalacion-librerias.md`.
- **Forma de testear**: no hay framework de tests publicado; se prueba
  ejecutando los programas de consola con casos de entrada (incluida la
  validación de argumentos de línea de comandos), comparando la salida con la
  solución oficial de `soluciones/` y razonando la complejidad en el
  cuestionario.
- `soluciones/` contiene proyectos completos (`.slnx` + `.csproj` +
  `Program.cs`): SpectreBasico, Logger, ArgsPrimos, VectorAnalizador,
  Mosca/Minerales (vector y matriz), Cine, Lotería, Ahorcado, CifradoCesar,
  ValidadorDniPasaporte, BaseDatosAlumnado, OrdenacionYBusqueda, InformeNotas,
  Binarios, CompresorDescompresor, etc.
- Existe además `visualizador/` (aplicación web de apoyo con HTML/CSS/JS) en
  la carpeta de la unidad.

### Proyecto asociado

**Sin proyecto asociado.** El README de la unidad no enlaza ningún repositorio
de proyecto; el material se centra en apuntes, prácticas y soluciones.

### Transparencias de la unidad

`Transparencias/PROG/UD03.md` (deck de la clase): materiales y RA/criterios,
índice del temario, y luego Arrays. Introducción (características,
indexación, localidad), Arrays unidimensionales (creación, recorridos, nulos,
referencias, `ref`/`in`, copias, `params`, redimensionar), Arrays
multidimensionales (rectangular vs. escalonada, recorridos, caché), Doble
búfer (swap, propagación, tearing), Cadenas (inmutabilidad, métodos,
`StringBuilder`, formato y cultura), Expresiones regulares, Algoritmos de
ordenación y búsqueda (Big O, todos los algoritmos, búsqueda binaria
recursiva), Instalación de librerías con NuGet (logs, Microsoft.Extensions.
Logging, Serilog, Spectre.Console) y Resumen.

### Puntos de atención

- **Rutas no publicadas**: `.gitignore` excluye `multimedia/`, `docs/`,
  `ejemplos/`, `evaluacion/`, `Extras/`, **todos los `*.pdf` salvo
  `presentaciones/*.pdf`** (los PDF de ejercicios de `practicas/` NO están
  publicados) y los ficheros de agentes: no los cites como accesibles por MCP.
  Sí son accesibles los apuntes `.md`, `README.md`, los `.md` de
  `practicas/`, `soluciones/`, `visualizador/`, `images/` y
  `presentaciones/`.
- El límite de la unidad está en los apuntes: arrays y strings son
  **estáticos e inmutables**; las colecciones dinámicas llegan en la UD07 y
  así lo indica el material.
- Al proponer código, respeta las contraseñas de la unidad: doble búfer para
  propagación, `StringBuilder` para texto en bucle, Regex anclada con `^` y
  `$`, validación estricta de argumentos de línea de comandos y diseño previo
  en papel.

## RA de esta unidad

**RA6: Escribe programas que manipulan información seleccionando y utilizando
tipos avanzados de datos.**

Criterios de evaluación (literales del README):

- a) Se han escrito programas que utilicen matrices (arrays).
- g) Se han utilizado expresiones regulares en la búsqueda de patrones en cadenas de texto.
