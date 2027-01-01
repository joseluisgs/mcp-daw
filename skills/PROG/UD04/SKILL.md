---
name: PROG UD04
description: >
  Úsala cuando el alumno trabaje la UD04 «Programación Orientada a Objetos (POO)»
  del módulo PROG (Programación, 1º de DAW) en el Técnico Superior en Desarrollo
  de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# PROG · UD04 — Programación Orientada a Objetos (POO)

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
crees que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("prog-UD04")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="prog-UD04")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="prog-UD04") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="prog-UD04", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="prog-UD04"` en `search`): nada de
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
1. get_assessment(unit="prog-UD04")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

- `01-conceptos-principios-poo.md` — qué es la POO, abstracción, ocultación,
  encapsulamiento, herencia (ES UN / TIENE UN), polimorfismo, modularidad, GC
  y por qué «POO no es programación orientada a clases».
- `02-objetos-clases.md` — identidad, estado y comportamiento, interfaz
  pública, la clase como molde, `new`, referencias, objetos de clases
  predefinidas (`DateTime`, `Random`, `string`), stack y heap, `null`.
- `03-organizacion-proyecto.md` — namespace y file-scoped namespace, `using`
  y alias, solución/proyecto/ensamblado (`.slnx`), CLI y Rider, NuGet y uso
  de una librería.
- `04-clases-miembros.md` — sintaxis de la clase, estado en propiedades,
  comportamiento en métodos, parámetros valor/`ref`/`out`/`in`, visibilidad y
  modificadores de acceso, `partial`, `is`/`as`, clases como tipos por
  referencia, UML y ejemplo completo (`CuentaBancaria`).
- `05-instanciacion-referencias-igualdad.md` — `new`, object initializers,
  propiedades `init`, target-typed new, `this` y encadenamiento de
  constructores, `ToString` e interpolación, igualdad vs. identidad,
  `Equals`/`GetHashCode`.
- `06-constructores-inicializacion.md` — constructores por defecto y
  parametrizados, sobrecarga y `this(...)`, estáticos y privados, de copia,
  opcionales/named/params, `readonly`, constructores en structs y records,
  errores en constructores, constructores primarios (C# 12) y finalizadores.
- `07-encapsulacion-propiedades-estaticos.md` — getters/setters clásicos y
  migración a propiedades, los cinco tipos de propiedades (autoimplementadas,
  solo lectura, `init`, calculadas `=>`, backing field), miembros estáticos,
  `const` y `static readonly`, clases estáticas, `required` frente a `init`,
  `Lazy<T>`.
- `08-enums-structs-records.md` — enums (valores, parsing, `[Flags]` y
  `HasFlag`), structs como tipos por valor, records e igualdad por valor,
  `record struct`, tipos anónimos y tuplas, comparativa class/struct/record.
- `09-composicion-anidadas.md` — clases anidadas (estáticas y de instancia) y
  composición («tiene un»), inyección de piezas por constructor y herencia
  frente a composición.
- `10-diseno-orientado-objetos.md` — del diagrama E/R al modelo de clases:
  correspondencia entidad-atributo-relación, cardinalidades 1-1, 1-N y N-M,
  quién pone el enlace (constructor o setter), navegabilidad y errores
  típicos de diseño.
- `11-patrones-diseno.md` — Singleton, Lazy (`Lazy<T>`), métodos fábrica,
  inicializadores estáticos, API fluida, Builder, Fachada y dependencias que
  llegan de fuera (inyección explícita).
- `12-excepciones.md` — excepciones en la POO: jerarquía, prevención con `if`
  frente a reacción con `try-catch`, `throw`, `finally`, rollback, burbujeo,
  orden de captura de específico a genérico.
- `13-buenas-practicas.md` — nomenclatura, SRP, métodos cortos, DRY,
  propiedades nunca campos públicos, inmutabilidad, validación temprana
  (fail-fast), documentación XML, rendimiento en getters, separación de
  capas.
- `14-resumen.md` — mapa conceptual, conceptos clave, errores comunes y
  checklist.

### Qué se practica y cómo se evalúa

- `practicas/01-test.md` — test de opción múltiple en bloques: conceptos y
  principios, objetos y clases, visibilidad y modificadores, constructores y
  `this`, igualdad/representación/propiedades, miembros estáticos, structs,
  records y patrones.
- `practicas/02-cuestionario.md` — cuestionario de razonamiento: pilares,
  clases y constructores, encapsulación, igualdad, patrones, excepciones y
  buenas prácticas.
- `practicas/03-practicas.md` — batería de ejercicios de POO en tres bloques:
  primera clase (enums, `ToString`, encapsulación, struct inmutable con
  `init`), clases que colaboran (estados, arrays y menús) y diseño avanzado
  (patrones, herencia y juegos). Diseño en papel antes de codificar.
- `practicas/04-cine.md` — CINE-DAW reescrito con POO: clases `Butaca`,
  `SalaCine`, `Entrada` e `Informe`, con la matriz encapsulada y modificadores
  de acceso elegidos con criterio.
- `practicas/05-star-wars-basico.md` — «antidroides»: sistema de combate en
  cuadrícula con POO básica (clases, enums, records o structs), parámetros
  por línea de comandos con validación.
- Evaluación: RA2 y RA4 con los criterios del README. Exámenes, entregas y
  correcciones están en `evaluacion/`, carpeta NO publicada.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Lenguaje**: C# orientado a objetos completo; objetivo `net11.0` en las
  soluciones.
- **Patrones de la unidad**: Singleton, Lazy, fábricas, Builder, Fachada,
  inyección por constructor, además de composición frente a herencia.
- **Librerías NuGet**: las soluciones usan paquetes de log vistos en la UD03
  (p. ej. `Serilog.Sinks.Console` en el proyecto DAWBank).
- **Forma de testear**: no hay framework de tests publicado; las prácticas se
  prueban desde el `Program.cs` (menús, validaciones y `try-catch`), con
  ejecución manual y comparación con las soluciones. El material insiste en
  el flujo **Análisis → Diseño → Codificación** (primero el papel).

### Proyecto asociado

**Sin proyecto asociado.** El README de la unidad no enlaza ningún repositorio
de proyecto; el material se centra en apuntes, prácticas y soluciones (en
`soluciones/` hay proyectos de ejemplo como DAWBank, Singleton,
ParkingLuisVives, Mosca o DetectorMinerales).

### Transparencias de la unidad

`Transparencias/PROG/UD04.md` (deck de la clase): materiales y RA2/RA4 con
criterios, índice del temario, y luego Conceptos y principios, Objetos y
clases, Espacios de nombres y organización, Clases y miembros, Instanciación
y referencias, Constructores, Encapsulación y propiedades, Enums/structs/
records, Clases anidadas y composición, Diseño POO (E/R → clases con
cardinalidades), Patrones básicos, Excepciones en la POO, Buenas prácticas y
Resumen.

### Puntos de atención

- **Rutas no publicadas**: `.gitignore` excluye `multimedia/`, `doc/`,
  `ejemplos/`, `evaluacion/`, `*.pptx` y los ficheros de agentes: no los
  cites como accesibles por MCP (los ejemplos de clase y los exámenes con
  entregas del alumnado están ahí). Sí son accesibles los apuntes `.md`,
  `README.md`, `practicas/`, `soluciones/`, `images/` y `presentaciones/`.
- Convenciones que el material marca como obligatorias: propiedades en lugar
  de campos públicos, validación temprana (fail-fast), comentarios del
  porqué, SRP/DRY, encapsulamiento con visibilidad mínima y diseño previo en
  papel.
- Las prácticas de esta unidad reutilizan enunciados de las anteriores
  (CINE-DAW pasa de matrices a clases): si el alumno pregunta por la versión
  previa, usa el material de esa otra unidad vía MCP, sin mezclar.

## RA de esta unidad

**RA2: Escribe y prueba programas sencillos, reconociendo y aplicando los
fundamentos de la programación orientada a objetos.**

Criterios de evaluación (literales del README):

- a) Se han identificado los fundamentos de la programación orientada a objetos.
- b) Se han escrito programas simples.
- c) Se han instanciado objetos a partir de clases predefinidas.
- d) Se han utilizado métodos y propiedades de los objetos.
- e) Se han escrito llamadas a métodos estáticos.
- f) Se han utilizado parámetros en la llamada a métodos.
- g) Se han incorporado y utilizado librerías de objetos.
- h) Se han utilizado constructores.
- i) Se ha utilizado el entorno integrado de desarrollo en la creación y compilación de programas simples.

**RA4: Desarrolla programas organizados en clases analizando y aplicando los
principios de la programación orientada a objetos.**

Criterios de evaluación (literales del README):

- a) Se ha reconocido la sintaxis, estructura y componentes típicos de una clase.
- b) Se han definido clases.
- c) Se han definido propiedades y métodos.
- d) Se han creado constructores.
- e) Se han desarrollado programas que instancien y utilicen objetos de las clases creadas anteriormente.
- f) Se han utilizado mecanismos para controlar la visibilidad de las clases y de sus miembros.
