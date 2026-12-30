---
name: PROG UD05
description: >
  Úsala cuando el alumno trabaje la UD05 «Programación Avanzada Orientada a
  Objetos» del módulo PROG (Programación, 1º de DAW) en el Técnico Superior en
  Desarrollo de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# PROG · UD05 — Programación Avanzada Orientada a Objetos

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
crees que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("prog-UD05")             → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="prog-UD05")   → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="prog-UD05") → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="prog-UD05", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="prog-UD05"` en `search`): nada de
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
1. get_assessment(unit="prog-UD05")  → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

- `01-fundamentos-herencia.md` — herencia en C# (herencia simple), ventajas y
  desventajas, `virtual`/`override`, `base`, orden de inicialización, lo
  estático no participa en el polimorfismo y «ocultar no es sobrescribir».
- `02-modelado-jerarquias.md` — clases y métodos abstractos como plantilla
  obligatoria, `new` frente a `override`, retorno más concreto (covarianza),
  jerarquías cerradas (`sealed` y `closed` de C# 15), `switch` sin `default`
  (error CS8509), excepciones propias con datos y cuándo cerrar una jerarquía.
- `03-tipado-datos.md` — `object` como raíz, los cuatro métodos de `object`,
  class/struct/record por dentro, `object` frente a `dynamic` y cuándo usar
  cada uno.
- `04-interfaces.md` — la interfaz como contrato, reglas, implementación de
  múltiples interfaces, interfaces que heredan de interfaces, métodos por
  defecto (C# 8), conflicto entre dos implementaciones por defecto y
  solución con implementación explícita y alias, interfaces pequeñas.
- `05-polimorfismo.md` — polimorfismo por herencia y por interfaces, el tipo
  manda no la referencia, sobrecarga ≠ polimorfismo, *vtable* y ligadura
  dinámica, conversiones `is`, `as` y cast, colecciones polimórficas.
- `06-tipos-union.md` — por qué `object`/`dynamic` no bastan, declaración con
  la palabra clave `union`, qué genera el compilador, cada caso cabe solo,
  `switch` sin `default` y cuándo cada mecanismo.
- `07-herencia-composicion.md` — IS-A frente a TIENE UN, pros y contras de
  cada uno, por qué manda la composición, motor detrás de una interfaz y
  interfaces que potencian la composición.
- `08-solid.md` — los cinco principios (S, O, L, I, D) con ejemplos y
  síntesis, y la nemotécnica.
- `09-result-excepciones.md` — la excepción interrumpe el flujo, «errores
  del dominio son datos», la misma transferencia con excepciones y con
  `Result`, switch sin `default`, regla: excepcional frente a esperado,
  `Result` granular o simple. **Límite de la unidad: sin genéricos propios;
  `Result<T>` llega en la UD06.**
- `10-repositorio-servicios.md` — patrón repositorio (guardar en SQL, probar
  en memoria), contrato e implementaciones, validadores que devuelven
  `Result`, servicio (repositorio + validadores → `Result`) y controlador
  exhaustivo.
- `11-otros-aspectos.md` — valor frente a referencia, `ref`, `out` e `in`
  (casos de uso y la trampa del `new`), seis ajustes de calidad y el
  `.csproj` robusto.
- `12-resumen.md` — mapa conceptual, errores comunes, checklist y «qué viene
  después».

### Qué se practica y cómo se evalúa

- `practicas/01-test.md` — test de opción múltiple en siete bloques:
  herencia y fundamentos, modificadores y jerarquías cerradas, tipos de datos,
  interfaces, polimorfismo y pattern matching, herencia frente a composición
  y SOLID, tipos union y `Result` frente a excepciones.
- `practicas/02-cuestionario.md` — cuestionario de razonamiento: cadena de
  inicialización, `closed` vs `sealed`, `object`/`dynamic`, excepciones
  personalizadas, abstract, `new` vs `override`, conflicto de interfaces,
  *vtable*, igualdad en class/struct/record, `is`/`as`/cast, SOLID, uniones y
  `Result`.
- `practicas/03-ejercicios.md` — ejercicios agrupados: herencia (mundo
  animal, vehículos, biblioteca, cuentas), clases abstractas e interfaces,
  polimorfismo, investigación (OCP, DIP, record sellada), tipos union,
  jerarquía `closed` (C# 15), la misma operación con excepciones y con
  `Result`, CRUD completo (repositorio, validador, servicio), paso de
  parámetros `ref`/`out`/`in` y un `.csproj` de calidad.
- `practicas/04-star-wars-avanzado.md` — «antidroides» avanzado: POO básica y
  avanzada (clases, enums, records/structs, herencia, interfaces,
  polimorfismo, tipos union y `Result`).
- `practicas/05-dawbank.md` — DAWBank completo por fases: dominio con `record`
  e interfaz `ICuentasRepository` (implementación en memoria), validadores,
  versión con excepciones (puente con la UD04) y versión con `Result`,
  operaciones completas; con criterios de evaluación y buenas prácticas.
  Recuerda: sin genéricos propios (`Result<T>` es UD06) y el modelo de cuenta
  es el de la UD05 (IBAN, inmutable), distinto del de la práctica DAWBank de
  la UD04.
- `practicas/06-alumnos-crud.md` — refactor del CRUD de alumnado: jerarquía
  `Alumno` abstracta con `AlumnoOrdinario`/`AlumnoLibre` `sealed`, `switch`
  sin `default` (CS8509), repositorio tras interfaz y dos versiones del
  manejo de errores (excepciones y `Result`). Indica `TargetFramework`
  `net11.0`, `LangVersion` `15`, `Nullable` enable y `TreatWarningsAsErrors`
  true. Diseño en papel antes de codificar.
- Evaluación: RA4 y RA7 con los criterios del README; cada práctica incluye
  sus propios criterios de evaluación y buenas prácticas.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Lenguaje**: C# avanzado (herencia, interfaces, pattern matching, uniones,
  `Result`); las prácticas nuevas se orientan a C# 15 (`union`, `closed`) con
  `net11.0`/`LangVersion 15`, frente al `net10.0` del material anterior.
- **Patrones**: patrón repositorio tras interfaz, validadores, servicio,
  controlador exhaustivo, factory en las prácticas, herencia frente a
  composición, SOLID.
- **Sin librerías NuGet nuevas**: la carpeta `soluciones/` de esta unidad
  está vacía y las prácticas renuncian explícitamente a lo de la UD04
  («ni el singleton del Banco ni Serilog»). El material de apoyo externo
  (`doc/`, `ejemplos/`) no está publicado.
- **Forma de testear**: no hay framework de tests publicado; la lógica se
  prueba con un repositorio en memoria (los datos reales no se tocan en
  pruebas), ejecutando las versiones A (excepciones) y B (`Result`) y
  comparándolas, más la autocorrección con los criterios de cada práctica.

### Proyecto asociado

**Sin proyecto asociado.** El README de la unidad no enlaza ningún repositorio
de proyecto; el material se centra en apuntes, prácticas y ejercicios.

### Transparencias de la unidad

`Transparencias/PROG/UD05.md` (deck de la clase): materiales de la unidad,
RA4 y RA7 con criterios, índice del temario, y luego Fundamentos de la
herencia, Modelado de jerarquías y abstracción (`sealed`/`closed`, CS8509,
excepciones propias), Tipado y datos, Interfaces, Polimorfismo, Tipos union,
Herencia frente a composición, SOLID, Result frente a excepciones, Repositorio
y servicios con Result, Otros aspectos de C# (`ref`/`out`/`in`, `.csproj`
robusto) y Resumen.

### Puntos de atención

- **Rutas no publicadas**: `.gitignore` excluye `multimedia/`, `doc/`,
  `ejemplos/`, `ejercicios/`, `evaluacion/` (si existiera), `*.pptx` y los
  ficheros de agentes: no los cites como accesibles por MCP. Sí son
  accesibles los apuntes `.md`, `README.md`, `practicas/`, `images/` y
  `presentaciones/`.
- Las prácticas 05 y 06 se apoyan en trabajo previo de la UD04 (DAWBank y un
  ejemplo de repositorio de alumnado) que vive en `ejemplos/`, **no
  publicado**: si el alumno lo pide, dilo y apunta a `soluciones/` o a las
  prácticas de esa unidad vía MCP.
- Límites que fija el material: **sin genéricos propios** (`Result<T>` es
  UD06), jerarquías cerradas con `switch` sin `default`, modelo de cuenta
  de la UD05 (IBAN e inmutable) frente al modelo de la práctica DAWBank de
  la UD04, y diseño previo en papel antes de tocar el IDE.

## RA de esta unidad

**RA4: Desarrolla programas organizados en clases analizando y aplicando los
principios de la programación orientada a objetos.** *(criterios de esta UD)*

Criterios de evaluación (literales del README):

- g) Se han definido y utilizado clases heredadas.
- h) Se han creado y utilizado métodos estáticos.
- i) Se han creado y utilizado conjuntos y librerías de clases.

**RA7: Desarrolla programas aplicando características avanzadas de los
lenguajes orientados a objetos y del entorno de programación.**

Criterios de evaluación (literales del README):

- a) Se han identificado los conceptos de herencia, superclase y subclase.
- b) Se han utilizado modificadores para bloquear y forzar la herencia de clases y métodos.
- c) Se ha reconocido la incidencia de los constructores en la herencia.
- d) Se han creado clases heredadas que sobrescriben la implementación de métodos de la superclase.
- e) Se han diseñado y aplicado jerarquías de clases.
- f) Se han probado y depurado las jerarquías de clases.
- g) Se han realizado programas que implementen y utilicen jerarquías de clases.
- h) Se ha comentado y documentado el código.
- i) Se han identificado y evaluado los escenarios de uso de interfaces.
- j) Se han identificado y evaluado los escenarios de utilización de la herencia y la composición.
