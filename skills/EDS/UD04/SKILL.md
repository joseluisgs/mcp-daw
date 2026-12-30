---
name: EDS UD04
description: >
  Úsala cuando el alumno trabaje la UD04 del módulo EDS (Entornos de
  Desarrollo), titulada «Diseño OO y UML: Diagrama de Clases», en el Técnico
  Superior en Desarrollo de Aplicaciones Web. Obliga a consultar el servidor
  MCP mcp-daw (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment)
  antes de proponer código y a no inventar reglas fuera del material del
  profesor. Resume la radiografía de la unidad: temario, prácticas,
  patrones, librerías, forma de testear y proyecto asociado.
---

# EDS · UD04 — Diseño OO y UML: Diagrama de Clases

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("eds-UD04")              → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="eds-UD04")    → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="eds-UD04")  → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="eds-UD04", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="eds-UD04"` en `search`): nada de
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
1. get_assessment(unit="eds-UD04")   → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

Apuntes en la raíz de la unidad, más la chuleta `chuleta.md`:

- `01-Introduccion.md` — Del enunciado al código; UML como estándar;
  conceptos clave de POO: abstracción y clasificación, encapsulamiento y
  ocultación; el «método del analista» y el error común de la biblioteca.
- `02-clases-elementos.md` — Representación de la clase (nombre,
  atributos, métodos), visibilidad y modificadores, estáticos, clases
  abstractas e interfaces; práctica de ingeniería inversa en Rider.
- `03-relaciones-estructura-inyeccion.md` — Asociación y multiplicidad,
  navegabilidad e implementación en C#, dependencias fuertes y débiles,
  inyección de dependencias por constructor vs. setter, agregación vs.
  composición (ciclo de vida), herencia e implementación; ejemplo maestro
  del sistema de notificaciones.
- `04-herencia-vs-composicion.md` — «es-un» frente a «tiene-un», caso del
  motor híbrido, especialización vs. especificación, tabla comparativa y
  truco para detectar el diseño en un enunciado.
- `05-tecnicas-analisis-trucos.md` — El Método del Analista: análisis
  lingüístico de enunciados, prueba de oro de la herencia, composición vs.
  agregación por el «vínculo vital», romper relaciones N:M con la clase
  relación (atributos de la relación, «precio congelado»), miembros
  estáticos y visibilidad; caso final de telemetría.
- `06-herramientas-representacion.md` — Mermaid como «diagram as code»:
  sintaxis de `classDiagram`, las seis relaciones, multiplicidad,
  etiquetas, estereotipos, genéricos; extensiones de VS Code (Mermaid
  Chart, Markdown Preview Mermaid Support, Draw.io Integration, PlantUML)
  y herramientas visuales Draw.io (diagrams.net) y StarUML (CASE que
  genera código); ejemplo corregido SmartCity.
- `07-jetbrains-rider-flujo-trabajo.md` — Ver Mermaid en Rider,
  ingeniería inversa (código → diagrama), ingeniería directa (diagrama →
  código) y el flujo de trabajo «Golden Path».
- `08-principios-solid.md` — Cada letra de SOLID con su error y su
  solución (clase Dios, «if» infinito, pingüino de Liskov, interfaz
  gorda, dependencia a la tecnología → inyección de dependencias) y
  checklist antes de entregar.
- `09-sistema-gestion-flotas-intergalacticas.md` — Caso integral
  «StarFleet Manager» analizado párrafo a párrafo (herencia y estáticos,
  Liskov e interfaces, composición y DI, muchos a muchos, DIP/OCP), con
  diagrama final en Mermaid, implementación en C# moderno y aplicación del
  patrón Factory.
- `10-museo-horrores.md` — Anti-patrones: God Class, espagueti relacional
  (dependencias circulares), obsesión primitiva (arrays paralelos),
  poltergeist (clases fantasma) y muerto viviente (datos zombis), con su
  solución.
- `11-resumen.md` — Mapa conceptual, conceptos clave, errores comunes,
  checklist, glosario y ejercicios de repaso.
- `chuleta.md` — Chuleta definitiva de UML + Mermaid + C#: de concepto a
  diagrama (sintaxis, relaciones, cardinalidad, navegabilidad) y de
  diagrama a código (cardinalidad, navegabilidad, romper N:M).

### Qué se practica y cómo se evalúa

En `practicas/`:

- `01-test.md` — Test de conocimientos de opción múltiple (sin
  solucionario publicado).
- `02-cuestionario.md` — Cuestionario de desarrollo con preguntas de
  investigación y desarrollo.
- `03-ejercicios.md` — Relación de ejercicios de análisis y modelado: una
  batería de enunciados largos de clientes reales (red social,
  gastronómico, consultoría, reservas, domótica, marketplace, etc.) más
  casos de **ingeniería inversa** (leer código y devolver su diagrama).
  Instrucciones: subrayar antes de dibujar, no saltarse datos de sobra,
  dibujar primero la estructura y comparar diagramas entre compañeros.
- `04-prompt.md` — Ingeniería de prompts y auditoría de IA: estructura de
  prompt (rol, tarea, restricciones, contexto), tres ejercicios (composición
  vs. agregación en una biblioteca, Open/Closed con pagos, detección de
  Singleton por ingeniería inversa) y entrega en `Informe_Auditoria_IA.md`
  con el prompt, la respuesta de la IA, el análisis crítico y la corrección
  propia.

Evaluación por entregas (test, informes y diagramas) contra los CCEE; el
material publicado no incluye rúbricas ni exámenes.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Herramientas de modelado**: Mermaid `classDiagram` (diagram as code,
  versionable en Git), Draw.io/diagrams.net y StarUML para el dibujo
  visual, extensiones de VS Code citadas en el apunte 06, y JetBrains
  Rider para ingeniería inversa y visualización.
- **Lenguaje de referencia**: C# (visibilidad, `static`, abstractas,
  interfaces, inyección por constructor/setter, genéricos, C# moderno con
  primary constructors en el caso StarFleet).
- **Patrones y principios**: SOLID con contraejemplos, patrón Factory,
  Singleton (en la práctica de auditoría), interfaces vs. herencia,
  anti-patrones del «museo de los horrores».
- **Forma de testear**: no hay proyecto con tests en esta unidad. La
  validación es **diseñística**: el checklist del apunte 11, el «checklist
  antes de entregar» de SOLID, la ingeniería inversa (código → diagrama)
  y la auditoría crítica del resultado. No propongas frameworks de test
  como si estuvieran en el material de la unidad.

### Proyecto asociado

**Sin proyecto asociado.** El README no tiene sección de proyecto
integrador ni enlaza repositorios. Atención: la unidad tiene una carpeta
`ejemplos/` con soluciones de los ejercicios (`ejemplos/NN/solucion.md` y
`ejemplos/resueltas/…`), pero **está en el `.gitignore` de la unidad y NO
se publica**: el agente no la ve por MCP, así que no la cites como
accesible ni la uses como fuente. Si el alumno pide la solución de un
ejercicio, di que no está en el material servido.

### Transparencias de la unidad

`Transparencias/EDS/UD04.md` es el deck de clase: «Materiales de la
unidad» (con badge del repositorio `EntornosDesarrollo-04-2026-2027`),
«Resultados de aprendizaje y criterios», índice de los puntos y
desarrollo de los once puntos con «punto de partida», resúmenes por punto
y cierre. El README enlaza los vídeos (resumen, clases y relaciones,
herramientas de representación, SOLID, herencia vs. composición) y la
lista de reproducción. Si `list_sources` no incluye el repo de
transparencias, no cites su ruta como accesible.

### Puntos de atención

- **Carpetas NO publicadas**: `docs/`, `multimedia/` y `ejemplos/` (ver
  arriba). No las cites como accesibles por MCP.
- Errores comunes que marca `11-resumen.md` (tabla de anti-patrones):
  God Class → dividir responsabilidades; dependencia circular → interfaces
  para romper el ciclo; obsesión primitiva → clase con propiedades en vez
  de arrays paralelos; poltergeist → eliminar intermediarios inútiles.
- Cuidados recurrentes del material: composición vs. agregación según el
  ciclo de vida (la «prueba del algodón»), no usar herencia por vagancia,
  romper N:M con clase relación, y comprobar que cada flecha del diagrama
  tiene su contrapartida en C#.
- Los CCEE van de a) a f): cita el criterio literal (incluido f),
  ingeniería inversa, al evaluar.

## RA de esta unidad

**RA5**: Genera diagramas de clases valorando su importancia en el
desarrollo de aplicaciones y empleando herramientas específicas.

Criterios de evaluación (literales del README de la unidad):

- a) Se han identificado los conceptos básicos de la programación orientada
  a objetos.
- b) Se han utilizado herramientas para la elaboración de diagramas de
  clases.
- c) Se ha interpretado el significado de diagramas de clases.
- d) Se han trazado diagramas de clases a partir de las especificaciones de
  las mismas.
- e) Se ha generado código a partir de un diagrama de clases.
- f) Se ha generado un diagrama de clases mediante ingeniería inversa.
