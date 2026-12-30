# PLANTILLA de skill — no es una skill

> Este fichero **no se carga**: es la plantilla con la que se generan las
> `SKILL.md` de cada unidad. Procedimiento completo en `AGENTS.md`
> («Procedimiento: generar o actualizar una skill»). La estructura es
> obligatoria; el contenido de la radiografía sale SIEMPRE del material real.

---
name: MOD-UD
description: >
  Úsala cuando el alumno trabaje la UDXX del módulo MOD en el Técnico Superior
  en Desarrollo de Aplicaciones Web. Obliga a consultar el servidor MCP mcp-daw
  (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment) antes de
  proponer código y a no inventar reglas fuera del material del profesor.
  Resume la radiografía de la unidad: temario, prácticas, patrones,
  librerías, forma de testear y proyecto asociado.
---

# MOD · UDXX — Título de la unidad

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("MOD-UDXX")              → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="MOD-UDXX")    → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="MOD-UDXX")  → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="MOD-UDXX", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="MOD-UDXX"` en `search`): nada de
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
1. get_assessment(unit="MOD-UDXX")   → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

### Qué se practica y cómo se evalúa

### Patrones, librerías y forma de testear (los de ESTA unidad)

### Proyecto asociado

### Transparencias de la unidad

### Puntos de atención

## RA de esta unidad
