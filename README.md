# mcp-daw 🎓

[![MCP](https://img.shields.io/badge/MCP-Curso:2026--2027-8A2BE2)](https://modelcontextprotocol.io/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020)](https://workers.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6)](https://www.typescriptlang.org/)
[![FP · DAW](https://img.shields.io/badge/FP-T%C3%A9cnico%20Superior%20DAW-00758F)](https://github.com/joseluisgs)

**Servidor MCP con todo el material del Técnico Superior en Desarrollo de Aplicaciones Web para que la IA consulte los apuntes, presentaciones y proyectos de referencia usados en clase de [joseluisgs.dev](https://joseluisgs.dev) antes de proponerte código o cualquier tipo de solución para que esta sea más fiel a lo que se enseña en el aula.**

## 📑 Tabla de Contenidos

- [mcp-daw 🎓](#mcp-daw-)
  - [📑 Tabla de Contenidos](#-tabla-de-contenidos)
  - [🎯 Descripción](#-descripción)
  - [🖼️ Infografía](#-infografía)
  - [🧠 ¿Qué es MCP?](#-qué-es-mcp)
  - [📂 Qué hay dentro](#-qué-hay-dentro)
  - [🛠️ Herramientas](#️-herramientas)
  - [🚀 Cómo se usa](#-cómo-se-usa)
  - [📖 Documentación técnica](#-documentación-técnica)
  - [⛔ Lo que esta herramienta no hace](#-lo-que-esta-herramienta-no-hace)
  - [👨‍💻 Autor](#-autor)
    - [Contacto](#contacto)
  - [Licencia de uso](#licencia-de-uso)

## 🎯 Descripción

Cuando le pides ayuda a una IA, casi siempre te responde con lo que ella recuerda de internet: patrones de otros cursos, librerías que no damos y "buenas prácticas" que no son las nuestras. El resultado es que te propone código que no tiene nada que ver con lo visto en clase.

Esta herramienta arregla eso poniendo a la IA delante de **nuestro material** y obligándola a consultarlo antes de abrir la boca:

- 📚 **Todo el material del curso en un solo sitio**: la guía, los apuntes de cada unidad, las presentaciones, las prácticas, las soluciones y los proyectos de referencia.
- 🔍 **Busca dentro de lo nuestro**: en vez de responder de memoria, rastrea apuntes y transparencias y te enseña dónde está escrito.
- 🚧 **No se salta temas**: solo ve material de la unidad que estáis dando. No te va a proponer código de algo que aún no se ha dado.
- 🤖 **Funciona con cualquier asistente** que entienda el protocolo MCP: Claude, ChatGPT, OpenCode, Copilot, Antigravity, Cursor…
- 🧩 **Skill por unidad**: un fichero de instrucciones que le marca el orden a seguir antes de proponerte nada (el profesor publicará cada una con su unidad).

## 🖼️ Infografía

De un vistazo: los asistentes compatibles, el flujo obligatorio, los atajos y el compromiso de honestidad. Está también en el anuncio del aula virtual.

![La IA del curso: MCP + skills — los cuatro asistentes compatibles (OpenCode, ChatGPT, Antigravity y Claude), el flujo obligatorio paso a paso, los tres atajos de consulta (get_practice, get_project, get_assessment) y el compromiso de honestidad: buscar en tus apuntes, citar el fichero de origen y no inventar](images/infografia.webp)

[Descargar en PNG (alta resolución)](images/infografia.png)

## 🧠 ¿Qué es MCP?

**MCP (Model Context Protocol)** es un estándar para que las IA conecten con herramientas externas. Es como el conector USB de los cargadores: da igual el móvil que tengas, si es USB entra. Así este servidor sirve igual para cualquier asistente, sin tocar nada.

Para que nos entendamos:

| Aquí | En la vida real |
| ---- | --------------- |
| **Servidor MCP** | La carta de un restaurante |
| **Herramientas** | Lo que se puede pedir: entrantes, platos fuertes, postres |
| **Skill** | La ficha que le dice al camarero en qué orden servir |
| **Asistente de IA** | El camarero que pide por ti |

La IA solo puede pedir lo que aparece en la carta, y dentro solo hay material publicado por el profesor. Por eso no se puede "acordar" de nada que no esté aquí.

## 📂 Qué hay dentro

Material del **Técnico Superior en Desarrollo de Aplicaciones Web (DAW)**. Este curso se dan:

- 📗 **1º de DAW**: Programación (PROG) y Entornos de Desarrollo (EDS)
- 📘 **2º de DAW**: Desarrollo Web en Entorno de Servidor (DWES)

De cada módulo se expone **todo lo que haya publicado**: la guía (índice, resultados de aprendizaje y evaluación), las unidades con sus apuntes, soluciones y prácticas, las transparencias de clase y los proyectos recomendados.

> 💡 **No hay listas de unidades escritas a propósito**: se descubren solas. El día que se publique una unidad nueva, aparecerá en la herramienta sin que nadie toque nada. Y los **proyectos recomendados para cada unidad** están en el README de esa unidad: la IA tiene que mirarlos ahí antes de proponerte uno.

## 🛠️ Herramientas

| Herramienta | Estado | Para qué sirve |
| ----------- | ------ | -------------- |
| `list_sources` | ✅ disponible | Lista el material disponible: guía, unidades, presentaciones y proyectos |
| `get_unit` | ✅ disponible | Resumen de una unidad desde el README del profesor: contenidos, proyectos recomendados, vídeos y resultados de aprendizaje con sus criterios |
| `get_module` | ✅ disponible | Resumen de un módulo desde su guía: unidades publicadas, resultados de aprendizaje y evaluación |
| `list_outcomes` | ✅ disponible | Resultados de aprendizaje y criterios de evaluación de una unidad o módulo, tal como los describe el profesor |
| `get_practice` | ✅ disponible | Enunciado directo de una práctica, test o cuestionario de una unidad, con el listado de prácticas y las carpetas de soluciones |
| `get_project` | ✅ disponible | Ficha de un proyecto integrador: README completo y esqueleto real del repo (carpetas, soluciones, proyectos y documentación) |
| `get_assessment` | ✅ disponible | Kit de evaluación de una unidad: RA y CCEE literales, prácticas entregables, soluciones de referencia, apuntes y proyectos de clase |
| `list_documents` | ✅ disponible | Muestra los ficheros reales de una fuente (apuntes, soluciones, prácticas) sin inventarse rutas |
| `search` | ✅ disponible | Busca dentro de los apuntes, presentaciones y código de una unidad |
| `read` | ✅ disponible | Trae el contenido literal de un apunte, transparencia o código, con su URL para citarlo |
| `list_updates` | ✅ disponible | Qué se ha publicado nuevo desde la última clase |

## 🚀 Cómo se usa

**Paso 1 · Añade el servidor a tu asistente**

En Claude, ChatGPT, OpenCode, Copilot, Antigravity o el asistente que uses, añade un servidor MCP con esta dirección:

```
https://mcp-daw.joseluisgs.workers.dev/mcp
```

Es la misma dirección para todos: si tu asistente pide una URL, pega esa; si pide un fichero de configuración, muchos aceptan algo así (el formato exacto varía según el asistente):

```json
{
  "mcpServers": {
    "mcp-daw": {
      "url": "https://mcp-daw.joseluisgs.workers.dev/mcp"
    }
  }
}
```

No pide usuario ni contraseña: solo expone material público del profesor.

> 📖 **[Tutorial completo: configurar y usar el MCP](docs/tutorial-mcp.md)**
> — instrucciones paso a paso para OpenCode, Claude Code, claude.ai,
> ChatGPT, VS Code, Cursor y Antigravity, cómo verificar la conexión y qué
> puedes pedirle.

**Paso 2 · Carga la skill de tu unidad**

La skill es el fichero de instrucciones que obliga a la IA a consultar el material antes de proponerte nada. Están en este repositorio, dentro de `skills/<módulo>/<unidad>/SKILL.md` (por ejemplo `skills/DWES/UD03/SKILL.md`): descarga la carpeta de tu unidad, dale el prefijo del módulo (`dwes-UD03`) para que no choque con la de otro módulo, y cárgala según tu asistente.

**Claude** (claude.ai, app de escritorio o Claude Code)

- *claude.ai / escritorio*: ve a **Customize → Skills** (también aparece como **Ajustes → Capacidades → Skills**) → **+ Create skill** → **Upload a skill** y sube la carpeta de tu unidad en ZIP. Actívala con el interruptor que aparece al lado.
- *Claude Code*: copia la carpeta dentro de `.claude/skills/` de tu proyecto (o en `~/.claude/skills/` si quieres usarla en todos) y vuelve a abrir Claude Code. La usará sola cuando le pidas algo que encaje con lo que describe.

**OpenCode**

- Copia la carpeta dentro de `.opencode/skills/` de tu proyecto (o en `~/.config/opencode/skills/` para todos tus proyectos). OpenCode la detecta sola; si quieres cargarla a mano, escribe en tu mensaje `@` seguido del nombre de la carpeta (por ejemplo `@dwes-UD03`).

**ChatGPT, Cursor, Antigravity, VS Code y los demás**

- Estos asistente también entienden el estándar *Agent Skills*: copia la carpeta en su carpeta de skills (`.cursor/skills/`, `.agents/skills/`, `.github/skills/`…) o súbela como plugin en ZIP (ChatGPT, claude.ai), según el [tutorial de skills](docs/tutorial-skills.md). Si tu asistente no tuviera soporte de skills, abre el `SKILL.md` de tu unidad, copia su contenido y pégalo como instrucciones personalizadas del chat o del proyecto: hace exactamente lo mismo.

> 💡 El nombre de la carpeta es el identificador de la skill: si lo cambias, cambia también la forma de invocarla.

> 📖 **[Tutorial completo: configurar y usar las skills](docs/tutorial-skills.md)**
> — dónde va la skill en cada asistente, cómo se invoca, cómo funciona sin
> gastar contexto y cómo verificar que el agente la obedece.

**Paso 3 · Pregunta con normalidad**

Por ejemplo: *"Hazme un formulario de login como el de clase"*.

La IA, siguiendo la skill, hará esto:

```
1. list_sources                  → qué material hay
2. get_unit("dwes-UD03")         → qué se ha dado y qué proyectos tocan
3. search(unit="dwes-UD03")      → dónde se explica eso en mis apuntes
4. read(fichero concreto)        → lo lee entero
5. Propuesta de código           → SOLO AHORA, y según lo leído
```

Ese orden no es opcional: hasta que no recorra los pasos, la skill no le deja proponer código.

> 📖 **[Tutorial de ejemplos de uso](docs/tutorial-ejemplos.md)** — preguntas
> reales que puedes copiar y pegar («haz un formulario como los de clase»,
> «evalúa mi arquitectura», «¿qué RA y CCEE estoy aplicando?», simulacros de
> examen…), con lo que hace por dentro y lo que vas a obtener.

## 📖 Documentación técnica

Los apuntes de arquitectura del proyecto —qué hay dentro, cómo funciona cada herramienta, cómo se indexa el material y cuándo se actualiza lo que ve el agente— están en [docs/arquitectura.md](docs/arquitectura.md).

Tutoriales para alumnos:

- **[Configurar y usar el MCP](docs/tutorial-mcp.md)** — paso a paso en cada asistente (OpenCode, Claude Code, claude.ai, ChatGPT, VS Code, Cursor, Antigravity), verificación y solución de problemas.
- **[Configurar y usar las skills](docs/tutorial-skills.md)** — conseguir la skill de tu unidad, instalarla en cada asistente, invocarla y verificar que el agente sigue el flujo.
- **[Ejemplos de uso](docs/tutorial-ejemplos.md)** — veinte preguntas reales agrupadas por intención (codificar, repasar, trabajar con tu proyecto, preparar la evaluación y comprobar la honestidad de la IA), con la cadena de herramientas MCP que recorre cada una.
- **[Uso honesto y citación](docs/uso-honesto.md)** — cómo citar el material del MCP en tus entregas (formato funcional) y modelo de declaración del uso de la IA.

## ⛔ Lo que esta herramienta no hace

- **No inventa fuentes**: solo lee material publicado por el profesor; no mira internet al margen.
- **No inventa reglas**: si algo no está en los apuntes, lo dice en vez de rellenar con lo que "suele hacerse".
- **No se salta unidades**: no propone código de temas que aún no se han dado.
- **No esconde de dónde sale nada**: cada respuesta lleva el fichero y el repositorio de origen, para que lo compruebes tú mismo.

## 👨‍💻 Autor

Codificado con :sparkling_heart: por [José Luis González Sánchez](https://joseluisgs.dev)

[![GitHub](https://img.shields.io/github/followers/joseluisgs?style=social)](https://github.com/joseluisgs)
[![GitHub](https://img.shields.io/github/stars/joseluisgs?style=social)](https://github.com/joseluisgs)

### Contacto

<p>
    <a href="https://joseluisgs.dev/" target="_blank">
        <img loading="lazy" src="https://raw.githubusercontent.com/joseluisgs/joseluisgs/master/images/social-icons/favicon.png" height="32">
    </a>&nbsp;
    <a href="https://github.com/joseluisgs" target="_blank">
        <img loading="lazy" src="https://raw.githubusercontent.com/joseluisgs/joseluisgs/master/images/social-icons/github.svg" height="32">
    </a>&nbsp;
    <a href="https://www.linkedin.com/in/JoseLuisGSDev" target="_blank">
        <img loading="lazy" src="https://raw.githubusercontent.com/joseluisgs/joseluisgs/master/images/social-icons/linkedin.png" height="32">
    </a>&nbsp;
    <a href="https://www.youtube.com/@joseluisgs" target="_blank">
        <img loading="lazy" src="https://raw.githubusercontent.com/joseluisgs/joseluisgs/master/images/social-icons/youtube.png" height="32">
    </a>&nbsp;
    <a href="https://x.com/JoseLuisGSDev" target="_blank">
        <img loading="lazy" src="https://raw.githubusercontent.com/joseluisgs/joseluisgs/master/images/social-icons/twitter.png" height="32">
    </a>&nbsp;
    <a href="https://www.instagram.com/joseluisgs.dev/" target="_blank">
        <img loading="lazy" src="https://raw.githubusercontent.com/joseluisgs/joseluisgs/master/images/social-icons/instagram.png" height="32">
    </a>
</p>

## Licencia de uso

Este repositorio está licenciado bajo **Creative Commons**. Por favor, si compartes, usas o modificas este proyecto, cita a su autor.

<a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es"><img alt="Licencia de Creative Commons" style="border-width:0" src="https://i.creativecommons.org/l/by-nc-sa/4.0/88x31.png" /></a>
