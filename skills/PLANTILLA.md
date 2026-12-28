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
  (list_sources → get_unit → list_documents → search → read) antes de proponer
  código y a no inventar reglas fuera del material del profesor. Resume la
  radiografía de la unidad: temario, prácticas, patrones, librerías, forma de
  testear y proyecto asociado.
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

## Radiografía de la unidad

### Temario (apuntes)

### Qué se practica y cómo se evalúa

### Patrones, librerías y forma de testear (los de ESTA unidad)

### Proyecto asociado

### Transparencias de la unidad

### Puntos de atención

## RA de esta unidad
