---
name: EDS UD05
description: >
  Úsala cuando el alumno trabaje la UD05 del módulo EDS (Entornos de
  Desarrollo), titulada «Desarrollo OO y UML: Diagramas de Comportamiento»,
  en el Técnico Superior en Desarrollo de Aplicaciones Web. Obliga a
  consultar el servidor MCP mcp-daw (list_sources → get_unit →
  list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer código y a no inventar
  reglas fuera del material del profesor. Resume la radiografía de la
  unidad: temario, prácticas, patrones, librerías, forma de testear y
  proyecto asociado.
---

# EDS · UD05 — Desarrollo OO y UML: Diagramas de Comportamiento

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("eds-UD05")              → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="eds-UD05")    → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="eds-UD05")  → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="eds-UD05", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="eds-UD05"` en `search`): nada de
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
1. get_assessment(unit="eds-UD05")   → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

- `01-introduccion.md` — Del «qué es» (clases) al «cómo funciona»;
  taxonomía de los diagramas de comportamiento y los cuatro que se
  estudian; mensaje, evento y respuesta; Mermaid como herramienta (con
  plantillas mínimas de casos de uso, secuencia y estados) y otras
  herramientas.
- `02-casos-uso.md` — Simbología UML, la frontera entre análisis y diseño
  (requisitos funcionales), tipos de actores y contraejemplos (falsos
  actores), el anti-patrón «gestionar», relaciones `<<include>>`
  (obligatoriedad) y `<<extend>>` (opcionalidad), ejemplo maestro del
  sistema de ventas y qué no es un caso de uso.
- `03-documentacion-casos-uso.md` — Plantilla oficial de documentación
  narrativa: independencia de la interfaz, pre y postcondiciones, control
  de flujo de excepciones y alternativos, con ejemplos CU-007 (pagar con
  PayPal y actor externo), CU-002 (inclusión obligatoria) y CU-010
  (extensión opcional).
- `04-secuencia.md` — Elementos y notación en Mermaid, creación
  (`<<new>>`) y destrucción (`X`) de objetos, condicional `alt`, bucles
  `loop`, operaciones CRUD completas del repositorio (`GetAll`, `GetById`,
  `Create`, `Update`, `Delete`) con su código C#, ejemplo de carrito de
  compra y fragmentos `par` y `opt`.
- `05-estados.md` — Máquina de estados: simbología, el semáforo como
  ejemplo cotidiano, ciclo de vida de un pedido, implementación en C# con
  patrón State y enumerados, guardas y acciones, estados compuestos, y la
  receta en cuatro pasos para plantear un diagrama desde cero.
- `06-actividades.md` — Diagramas de actividad: diferencias con los
  diagramas de flujo, nodos de acción, decisión y fusión, fork/join,
  señales, swimlanes, receta de dibujo en cuatro pasos, varios ejemplos
  (login, compras online, reserva con carriles, cajero automático) y su
  implementación en código.
- `07-trazabilidad.md` — Las cuatro reglas de oro de coherencia (mensaje
  ↔ método, estado ↔ clase, participante ↔ clase, flujo ↔ caso de uso),
  mapa de coherencia, trazabilidad implementada en C#, matriz de
  verificación y checklist final de UML.
- `08-resumen.md` — Mapa conceptual, conceptos clave, errores comunes,
  checklist ligado a las CCEE, glosario y ejercicios de repaso.

### Qué se practica y cómo se evalúa

En `practicas/`:

- `01-test.md` — Test de conocimientos en bloques (fundamentos del
  modelado de comportamiento, casos de uso y narrativa, secuencia,
  estados, trazabilidad y herramientas, actividad); sin solucionario
  publicado.
- `02-cuestionario.md` — Preguntas de investigación y desarrollo
  (razonamiento, no memorización).
- `03-ejercicios.md` — Relación de ejercicios de modelado repartida en
  partes: casos de uso (con identificación de actores y relaciones
  include/extend), diagramas de actividad (decisiones anidadas, señales,
  swimlanes), diagramas de secuencia (desde compras hasta TPV y
  devoluciones) y diagramas de estados (ciclo de vida de multas, pedidos,
  lavadora), más una parte de ejemplos de CRUD con propuesta de solución
  en Mermaid. Para varios ejercicios hay que redactar además el **flujo de
  eventos** con la plantilla del punto `03-documentacion-casos-uso.md`
  (escenario principal y alternativos).

Evaluación por entregas (test, respuestas y diagramas) contra los CCEE a)–h);
el material publicado no incluye rúbricas ni exámenes.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Herramientas de modelado**: Mermaid como hilo conductor, con las
  plantillas mínimas del punto 01: casos de uso dibujados con `graph` (del
  flowchart), `sequenceDiagram` para secuencia, `stateDiagram-v2` para
  estados y `flowchart TD` para actividad; las demás herramientas se
  citan sin entrar a fondo.
- **Lenguaje de referencia**: C# para el código que acompaña a los
  diagramas: enum + patrón State para estados, clase `ProductoRepository`
  con CRUD completo para secuencia, y la trazabilidad implementada
  (mensaje ↔ método, estado ↔ atributo/método).
- **Patrones de diseño de la unidad**: plantilla narrativa de caso de uso
  con pre/postcondiciones y flujos alternativos, anti-patrón «gestionar»,
  actores específicos, y las cuatro reglas de oro de coherencia entre
  diagramas.
- **Forma de testear**: no hay proyecto con tests en esta unidad. La
  validación es la **matriz de verificación y el checklist final** del
  punto `07-trazabilidad.md` (coherencia entre diagramas y con las
  clases) y la corrección guiada de los ejercicios. No propongas
  frameworks de test como si estuvieran en el material.

### Proyecto asociado

**Sin proyecto asociado.** El README no tiene sección de proyecto
integrador ni enlaza repositorios. Atención: `03-ejercicios.md` remite a
las soluciones de algunos ejercicios «en `ejemplos/`» (`ejemplos/NN/solucion.md`),
pero esa carpeta **está en el `.gitignore` de la unidad y NO se publica**:
el agente no la ve por MCP. No cites `ejemplos/` como accesible; si el
alumno busca la solución, di que no está en el material servido.

### Transparencias de la unidad

`Transparencias/EDS/UD05.md` es el deck de clase: «Materiales de la
unidad» (con badge del repositorio `EntornosDesarrollo-05-2026-2027`),
«Resultados de aprendizaje y criterios», índice de los puntos y
desarrollo de los ocho puntos con «punto de partida», resúmenes por punto
y cierre. Si `list_sources` no incluye el repo de transparencias, no
cites su ruta como accesible.

### Puntos de atención

- **Carpetas NO publicadas**: `docs/`, `multimedia/` y `ejemplos/`. No las
  cites como accesibles por MCP (incluso aunque el propio enunciado de
  una práctica apunte a `ejemplos/`).
- Errores comunes que marca `08-resumen.md`: mensajes fantasma en
  secuencia (un mensaje sin método en la clase); estados sin respaldo en
  clases; objetos sin clase dibujada; actividad desincronizada del caso de
  uso; diseñar sobre la marcha; no revisar los diagramas juntos.
- Cuidados del material: los actores y los casos de uso deben ser
  concretos (nada de «gestionar»), `include` es obligatorio y `extend`
  opcional, y todo mensaje/estado/participante debe existir en el diagrama
  de clases correspondiente (reglas de trazabilidad).
- Incoherencias conocidas en el material: el README enlaza un vídeo
  «Resumen» con la URL vacía, y su línea de identidad repite el título
  («Diseño OO: Desarrollo OO y UML…»). Ante dudas, manda el H1 del
  README.
- Los CCEE van de a) a h): cita el criterio literal al evaluar.

## RA de esta unidad

**RA6**: Genera diagramas de comportamiento valorando su importancia en el
desarrollo de aplicaciones y empleando herramientas específicas.

Criterios de evaluación (literales del README de la unidad):

- a) Se han identificado los distintos tipos de diagramas de
  comportamiento.
- b) Se ha reconocido el significado de los diagramas de casos de uso.
- c) Se han interpretado diagramas de interacción.
- d) Se han elaborado diagramas de interacción sencillos.
- e) Se ha interpretado el significado de diagramas de actividades.
- f) Se han elaborado diagramas de actividades sencillos.
- g) Se han interpretado diagramas de estados.
- h) Se han planteado diagramas de estados sencillos.
