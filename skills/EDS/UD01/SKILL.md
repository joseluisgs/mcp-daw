---
name: EDS UD01
description: >
  Úsala cuando el alumno trabaje la UD01 del módulo EDS (Entornos de
  Desarrollo), titulada «Desarrollo de Software», en el Técnico Superior en
  Desarrollo de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
---

# EDS · UD01 — Desarrollo de Software

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("eds-UD01")              → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="eds-UD01")    → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="eds-UD01")  → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="eds-UD01", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="eds-UD01"` en `search`): nada de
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
1. get_assessment(unit="eds-UD01")   → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

Apuntes en la raíz de la unidad, cada uno con «punto de partida»,
tablas comparativas, ejemplos reales y resumen al final:

- `01-introduccion.md` — Qué es el desarrollo de software y por qué no
  podemos saltarnos pasos; distinción entre programar y desarrollar;
  proyecto vs. programa vs. script; la regla del 80/20.
- `02-software-hardware.md` — Tipos de software (sistema, aplicación,
  desarrollo; a medida vs. estándar), hardware, relación entre ambos desde
  el SO y desde las aplicaciones, el «puente hardware-software».
- `03-ciclo-vida.md` — Las nueve fases del ciclo de vida (planificación,
  análisis con tipos de requisitos y ERS, diseño, codificación, pruebas,
  documentación, explotación, mantenimiento, retirada) ilustradas con el
  mini-proyecto «calculadora de calificaciones».
- `04-modelos-metodologias.md` — Modelos clásicos (cascada, modelo en V),
  prototipos, evolutivos/incrementales (espiral) y ágiles: Manifiesto
  Ágil, Kanban, Scrum, XP con TDD y programación por parejas, más
  comparativa y criterios de elección.
- `05-lenguajes-programacion.md` — Elementos de un lenguaje y clasificación
  por nivel de abstracción, mecanismo de traducción (compilado,
  interpretado, mixto, transpilado), sistema de tipos (rigidez, verificación,
  inferencia), paradigmas y generaciones; criterios de selección.
- `06-proceso-traduccion.md` — Traducción vs. compilación vs.
  interpretación, fases del traductor, código fuente/objeto/ejecutable,
  máquinas virtuales, entornos de ejecución y frameworks.
- `07-herramientas-apoyo.md` — Herramientas de desarrollo, CASE por fases,
  RAD, IDE, control de versiones con Git y contenedores con Docker.
- `08-perfiles.md` — Arquitecto, jefe de proyecto, analista,
  analista-programador, programador, QA, full-stack, DevOps, Scrum master,
  diseño UX/UI y organigrama de un equipo.
- `09-caso-estudio.md` — C# y .NET como caso de estudio: clasificación de
  C#, compilación con Roslyn, CLR y JIT, ensamblados, .NET Framework vs.
  .NET.
- `10-resumen.md` — Mapa conceptual, conceptos clave, checklist de
  supervivencia, errores comunes, glosario y ejercicios de repaso.

### Qué se practica y cómo se evalúa

Todo en `practicas/`, con «formato de entrega» explícito en cada fichero:

- `01-test.md` — Test de conocimientos de opción múltiple organizado en
  bloques temáticos (software/hardware, ciclo de vida, modelos y
  metodologías, lenguajes, proceso de traducción, herramientas y perfiles).
  Sin solucionario publicado.
- `02-cuestionario.md` — Cuestionario de razonamiento (preguntas abiertas
  justificadas, no de memorización).
- `03-practica-lenguajes.md` — Análisis de los lenguajes más demandados
  según el índice TIOBE: tabla con mecanismo de traducción, paradigma,
  tipado (rigidez y verificación), inferencia de tipos, nivel de
  abstracción y ejemplo de uso. Entrega: informe en PDF o Markdown con
  tabla y reflexión final.
- `04-practica-metodologias.md` — Informe comparativo de modelos clásicos,
  evolutivos y ágiles (tabla de características) más preguntas de reflexión
  sobre gestión de fallos y cambios; exige citar fuentes.
- `05-practica-java-csharp.md` — Comparativa del proceso
  fuente→ejecutable de Java, C#, Python y TypeScript (bytecode, CIL,
  `.pyc`, transpilación con `tsc`), explicación del JIT y de la
  multiplataforma, y tabla comparativa final. Entrega: informe con
  diagramas de flujo, respuestas, tabla, conclusión y bibliografía.

Evaluación: cada RA se evalúa de forma independiente con nota de 0 a 10 y
hace falta un mínimo de 5 en cada RA (tal y como fija el README del módulo
en `UD00`). El material publicado de esta unidad no incluye ni rúbricas ni
exámenes: `evaluacion/` está en el `.gitignore` de la unidad y **no se sirve
por MCP**.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Referencia de lenguaje**: C# sobre .NET es el hilo conductor (Roslyn,
  IL/CIL, CLR, JIT, ensamblados, NuGet); Java (JVM/bytecode), Python
  (intérprete y `.pyc`) y TypeScript (transpilación) se usan solo para
  comparar.
- **Herramientas citadas en los apuntes**: IDE (Rider como principal, VS
  Code como alternativo), Git para control de versiones, Docker para
  contenedores, herramientas CASE y RAD. Ver `07-herramientas-apoyo.md`.
- **Forma de testear**: los apuntes mencionan JUnit (Java), pytest (Python),
  Jest (JavaScript) y NUnit como frameworks, y TDD dentro de XP, pero **esta
  unidad no publica código ni suite de tests**: la verificación es por el
  test de conocimientos, el cuestionario y los informes entregados. Si te
  piden un framework, di que en esta unidad no hay proyecto donde aplicarlo
  y cita el apunte donde se nombran.

### Proyecto asociado

**Sin proyecto asociado.** El README de la unidad no tiene sección de
proyecto integrador ni enlaza repositorios. El «mini-proyecto calculadora
de calificaciones» es un hilo didáctico del apunte `03-ciclo-vida.md`, no un
repositorio. No propongas Tienda, AulaChat ni ningún otro repo.

### Transparencias de la unidad

`Transparencias/EDS/UD01.md` es el deck de clase: secciones «Materiales de
la unidad» (con badge del repositorio `EntornosDesarrollo-01-2026-2027`),
«Resultados de aprendizaje: RA1 (1/2) y (2/2)», índice de los puntos y
desarrollo de cada punto con su «punto de partida» y resumen, cerrando con
el checklist y los errores comunes. El README del módulo (`UD00`) enlaza los
vídeos de la unidad y la lista de reproducción en YouTube. Si `list_sources`
no incluye el repo de transparencias, no cites su ruta como accesible:
úsalo solo para seguir el hilo de la clase.

### Puntos de atención

- **Carpetas NO publicadas** (están en el `.gitignore` de la unidad y el
  agente no las ve por MCP): `docs/`, `evaluacion/`, `multimedia/`. No
  cites esas rutas como accesibles; si el alumno pregunta por un examen o
  una rúbrica, di que no están en el material servido.
- Errores comunes que el propio material marca (ver `10-resumen.md`):
  confundir software de sistema y de aplicación; saltarse fases del ciclo
  de vida; usar cascada con requisitos cambiantes; dejar las pruebas para
  el final; creer que C# es «interpretado puro» (el flujo es C# → IL →
  JIT → máquina); olvidar documentar; no usar un IDE.
- Los CCEE del README usan letras (a)–(g): al evaluar o corregir, cita el
  criterio literal, no lo parafrasees de memoria.
- La guía del módulo (`UD00/README.md`) enlaza más unidades de las que
  tienen material publicado: si `list_sources` no devuelve otra UD del
  módulo, no simules su contenido.

## RA de esta unidad

**RA1**: Reconoce los elementos y herramientas que intervienen en el
desarrollo de un programa informático, analizando sus características y las
fases en las que actúan hasta llegar a su puesta en funcionamiento.

Criterios de evaluación (literales del README de la unidad):

- a) Se ha reconocido la relación de los programas con los componentes del
  sistema informático: memoria, procesador, periféricos, entre otros.
- b) Se han identificado las fases de desarrollo de una aplicación
  informática.
- c) Se han diferenciado los conceptos de código fuente, objeto y ejecutable.
- d) Se han reconocido las características de la generación de código
  intermedio para su ejecución en máquinas virtuales.
- e) Se han clasificado los lenguajes de programación, identificando sus
  características.
- f) Se ha evaluado la funcionalidad ofrecida por las herramientas
  utilizadas en el desarrollo de software.
- g) Se han identificado las características y escenarios de uso de las
  metodologías ágiles de desarrollo de software.
