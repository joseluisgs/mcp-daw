---
name: EDS UD03
description: >
  Úsala cuando el alumno trabaje la UD03 del módulo EDS (Entornos de
  Desarrollo), titulada «Sistema de Control de Versiones», en el Técnico
  Superior en Desarrollo de Aplicaciones Web. Obliga a consultar el servidor
  MCP mcp-daw (list_sources → get_unit → list_documents → search → read, con atajos
  get_practice, get_project y kit de evaluación get_assessment)
  antes de proponer código y a no inventar reglas fuera del material del
  profesor. Resume la radiografía de la unidad: temario, prácticas,
  patrones, librerías, forma de testear y proyecto asociado.
---

# EDS · UD03 — Sistema de Control de Versiones

> **Fuente de verdad**: el material publicado en GitHub (lo que sirve el MCP).
> Nada de este resumen está inventado: todo sale de los apuntes, prácticas,
> soluciones, transparencias y proyectos de ESTA unidad.

## Flujo obligatorio antes de proponer código

Sin saltarte ninguno. Si una llamada falla, dilo; no la sustituyas con lo que
creas que hay.

```
1. list_sources                      → confirmar qué material existe hoy
2. get_unit("eds-UD03")              → contenidos, proyectos recomendados y RA
3. list_outcomes(unit="eds-UD03")    → criterios literales con los que evaluar
4. list_documents(source_id)         → rutas REALES de los ficheros (no inventes rutas)
5. search(query=…, unit="eds-UD03")  → DÓNDE está explicado o implementado
6. read(source_id, path)             → el contenido LITERAL, para citarlo
7. SOLO AHORA proponer código        → y según lo leído, no de memoria
```

**Atajos** — cuando lo pedido sale de una sola llamada, usa en vez de los
pasos 4-6 (el resto del flujo sigue en pie):

- El alumno pide **una práctica, un test o el formato de los tests** →
  `get_practice(unit="eds-UD03", practice="…")`: enunciado literal con su
  URL, listado de prácticas y carpetas de soluciones.
- El alumno pide **el proyecto integrador** → `get_project("…")`: README
  completo y esqueleto real del repo (ambiguo → te da los encajes).

## Reglas duras

- **Solo material de ESTA unidad** (`unit="eds-UD03"` en `search`): nada de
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
1. get_assessment(unit="eds-UD03")   → RA y CCEE LITERALES + entregables + soluciones + apuntes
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

Apuntes en la raíz de la unidad, con abundantes bloques de comandos
comentados y «chuletas» integradas al final de cada punto:

- `01-git-inicial.md` — Git frente a sistemas centralizados, hashes;
  conceptos (repositorio, commit, staging, working directory, HEAD) y los
  tres estados; instalación y `.gitconfig`; comandos esenciales: `init`,
  `clone`, `status`, `add`, `commit`, `diff`, `log`, deshacer
  (`restore`/`revert`/`reset`), `rm`, `.gitignore`, tags y `stash`; cierre
  con un ejercicio guiado del primer repositorio.
- `02-git-avanzado.md` — Ramas, merge (fast-forward vs. merge commit,
  estrategias), cherry-pick, rebase e interactivo (pick/reword/squash/
  fixup/drop), resolución de conflictos paso a paso, estrategias de
  branching, flujos GitHub Flow / GitFlow / Trunk-Based, `main` vs `master`
  y buenas prácticas de ramas.
- `03-git-remoto.md` — Arquitectura remota; `remote`, `push`, `fetch`,
  `pull` y la diferencia entre fetch y pull; GitHub (crear, clonar,
  sincronizar), tags y Semantic Versioning, claves SSH (ed25519), HTTPS vs
  SSH, `.editorconfig`, workflow remoto completo, GitHub Pages y
  despliegue con GitHub Actions.
- `04-colaboracion.md` — Pull requests (flujo completo con GitHub CLI,
  negociación, buenas prácticas, branch protection), fork e `upstream`,
  code review y `CODEOWNERS`, GitHub Actions (CI/CD con
  `.github/workflows/ci.yml`), issues, projects, convenciones de mensajes
  (Conventional Commits).
- `05-herramientas.md` — Clientes gráficos (GitKraken, GitHub Desktop,
  Sourcetree, VS Code + Git, Rider), extensiones GitLens y Git Graph,
  GitHub CLI (`gh`) con flujo completo, recursos de aprendizaje,
  configuración avanzada, errores comunes con comandos de emergencia, y
  personalización de terminal con Oh My Posh y Nerd Fonts.
- `06-guia-emergencia.md` — Regla de oro y diagrama de decisión; nueve
  escenarios de emergencia: mensaje de commit mal, contenido mal, tag mal
  creado (local y remoto), rama equivocada, fusión por error (local y
  remoto), push con datos equivocados y PR aceptada por error.
- `07-resumen.md` — Mapa conceptual, conceptos clave, herramientas, tabla
  de errores comunes, checklist, glosario, ejercicios de repaso y buenas
  prácticas.

### Qué se practica y cómo se evalúa

Todo en `practicas/`; la evidencia es **historial y capturas** (`git log
--oneline --graph --all`, `git tag`, `git remote -v`, `gh pr list`) más la
URL del repositorio cuando se sube:

- `01-test.md` — Test de conocimientos en bloques (fundamentos, comandos,
  ramas y fusiones, remotos y GitHub, colaboración, herramientas y CLI);
  sin solucionario publicado.
- `02-cuestionario.md` — Cuestionario de razonamiento (merge vs rebase,
  `stash`, fork, `push --force`, etc.).
- `03-practica01.md` — Git local sin ramas: inicialización, primer commit,
  áreas, tags, autores, deshacer commits y recuperación/revert.
- `04-practica02.md` — Ramificación local: ramas, merge con conflictos,
  rebase, cherry-pick y corrección de un commit en la rama equivocada.
- `05-practica03.md` — Repositorios remotos: creación y conexión, pull vs
  fetch, ramas remotas, deshacer cambios publicados y limpieza de ramas.
- `06-practica04.md` — Flujo colaborativo en pareja con pull requests
  (roles Alumno A/Alumno B, fork, revisión, cambios solicitados, cambio de
  roles); entrega en tabla: URLs de ambos repos, captura de `gh pr list`,
  del historial y del PR fusionado.
- `07-practica05.md` — Práctica individual: desarrollo de `task-manager`
  (proyecto de consola .NET) aplicando ramas, merge, rebase, cherry-pick y
  revert; entrega por capturas y reflexión escrita.
- `08-practica06.md` — Prática en pareja: proyecto colaborativo
  `quote-generator` con Git y GitHub.

**Solución publicada**: `soluciones/task-manager/` con `task-manager.slnx`
y el proyecto `task-manager/` (`task-manager.csproj`, `Program.cs`,
`Tasks.cs`, `Utils.cs`, `README.md`). Es una app de consola en .NET 10
(C# 14, nullable y warnings como errores) **sin dependencias NuGet y sin
tests**.

### Patrones, librerías y forma de testear (los de ESTA unidad)

- **Herramientas reales**: Git en terminal, GitHub, GitHub CLI (`gh`),
  GitKraken/GitHub Desktop/Sourcetree como GUI, Rider y VS Code con su
  integración Git, extensiones GitLens y Git Graph, claves SSH ed25519,
  `.editorconfig`, GitHub Actions para CI/CD y Oh My Posh + Nerd Fonts.
- **Patrones de trabajo**: feature branch, GitHub Flow, GitFlow,
  trunk-based con feature flags, Conventional Commits, PR con revisión y
  branch protection.
- **Forma de testear**: no hay suite de tests en el material de la unidad
  (el `.csproj` de `task-manager` no incluye frameworks ni proyecto de
  tests). La verificación se hace sobre el historial de Git: capturas de
  `git log --oneline --graph --all`, estado del repositorio y URLs
  publicadas. Si te piden «cómo se testea aquí», responde con esa
  evidencia y di que no hay tests automatizados publicados.

### Proyecto asociado

**Sin proyecto asociado** en el sentido de `get_unit.projects`: el README
no tiene sección de proyecto integrador. Sí hay repos de práctica del
alumnado descritos en las prácticas (`task-manager`, `quote-generator`) y
la solución de `task-manager` publicada en `soluciones/`. El README
además enlaza un tutorial de Git y GitHub externo
(`joseluisgs/git-tutorial`): si `list_sources` no lo devuelve, no lo des
por consultable por MCP.

### Transparencias de la unidad

`Transparencias/EDS/UD03.md` es el deck de clase: «Materiales de la
unidad» (con badge del repositorio `EntornosDesarrollo-03-2026-2027`),
«Resultados de aprendizaje y criterios», índice de los puntos y
desarrollo de cada uno (Git inicial, avanzado, remoto, colaboración,
herramientas, guía de emergencia, resumen) con «punto de partida»,
chuletas por punto y resumen final. El README enlaza los vídeos de la
unidad y la lista de reproducción. Si `list_sources` no incluye el repo de
transparencias, no cites su ruta como accesible.

### Puntos de atención

- **Carpetas NO publicadas**: `evaluacion/` (examen, rúbrica y
  solucionario) está en el `.gitignore` de la unidad, y de `multimedia/`
  solo se suben los `.md` (los vídeos `.mp4` están ignorados). No cites
  esas rutas como accesibles.
- **SÍ publicado**: `chuletas/` con los cheat sheets de Git y GitHub en
  PDF, `images/`, `presentaciones/` y `soluciones/task-manager/`.
- Errores comunes que marca `07-resumen.md`: hacer `push` sin `pull`;
  `reset --hard` sin pensar; commits sin mensaje claro; ignorar
  `.gitignore`; commits poco frecuentes; mezclar features en una rama;
  no usar ramas en equipo; usar cherry-pick sin entender; `git add .` sin
  revisar; commitear secretos; `push --force` en ramas compartidas.
- Ante cualquier error de Git, la unidad manda consultar
  `06-guia-emergencia.md` antes de improvisar: un `reset` equivocado puede
  borrar trabajo y hay escenarios concretos con su comando.
- **Aviso de coherencia**: el README asocia esta unidad al **RA4**
  («Optimiza código empleando las herramientas disponibles en el entorno
  de desarrollo») con los CCEE f), h) e i) sobre control de versiones,
  repositorios remotos e integración continua. Es la asociación que fija
  el material: al evaluar, usa esos criterios literales y no inventes un
  RA distinto.

## RA de esta unidad

**RA4** (así lo fija el README de la unidad): Optimiza código empleando
las herramientas disponibles en el entorno de desarrollo.

Criterios de evaluación (literales del README de la unidad):

- f) Se ha realizado el control de versiones integrado en el entorno de
  desarrollo.
- h) Se han utilizado repositorios remotos para el desarrollo de código
  colaborativo.
- i) Se han utilizado herramientas para la integración continua del
  código.
