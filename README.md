# mcp-daw 🎓

[![MCP](https://img.shields.io/badge/MCP-2026--07--28-8A2BE2)](https://modelcontextprotocol.io/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020)](https://workers.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)](https://www.typescriptlang.org/)
[![FP · DAW](https://img.shields.io/badge/FP-T%C3%A9cnico%20Superior%20DAW-00758F)](https://github.com/joseluisgs)

**Servidor MCP con todo el material del Técnico Superior en Desarrollo de Aplicaciones Web para que la IA consulte los apuntes, presentaciones y proyectos de referencia usados en clase antes de proponerte código.**

## 📑 Tabla de Contenidos

- [mcp-daw 🎓](#mcp-daw-)
  - [📑 Tabla de Contenidos](#-tabla-de-contenidos)
  - [🎯 Descripción](#-descripción)
  - [🧠 ¿Qué es MCP?](#-qué-es-mcp)
  - [📂 Qué hay dentro](#-qué-hay-dentro)
  - [🛠️ Herramientas](#️-herramientas)
  - [🚀 Cómo se usa](#-cómo-se-usa)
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
- 🤖 **Funciona con cualquier asistente** que entienda el protocolo MCP: Claude, ChatGPT, Copilot, Cursor…
- 🧠 **Hay una skill por unidad**: un fichero de instrucciones que le marca el orden a seguir antes de proponerte nada.

## 🧠 ¿Qué es MCP?

**MCP (Model Context Protocol)** es un estándar para que las IA conecten con herramientas externas. Es como el conector USB de los cargadores: da igual el móvil que tengas, si es USB entra. Así este servidor sirve igual para cualquier asistente, sin tocar nada.

Para que nos entendamos:

| Aquí | En la vida real |
| ---- | --------------- |
| **Servidor MCP** | El mostrador con ventanillas de la universidad |
| **Herramientas** | Cada ventanilla: matrícula, notas, biblioteca… |
| **Skill** | El folleto que te dice en qué orden pedir tus papeles |
| **Asistente de IA** | El que hace la gestión por ti |

La IA solo puede mirar por esas ventanillas, y dentro solo hay material publicado por el profesor. Por eso no se puede "acordar" de nada que no esté aquí.

## 📂 Qué hay dentro

Material del **Técnico Superior en Desarrollo de Aplicaciones Web (DAW)**, curso 2026-2027. De momento están publicadas las unidades de **Desarrollo Web en Entornos Servidor**; a medida que salgan las de 1º y las de los demás módulos, se van añadiendo solas a la herramienta:

| Fuente | Qué contiene |
| ------ | ------------ |
| 📖 **Guía DWES** | Índice de unidades, resultados de aprendizaje, vídeos y evaluación |
| 📝 **UD01** · Introducción al desarrollo de software en servidor | Apuntes + soluciones + prácticas |
| 📝 **UD02** · Desarrollo de servicios web en .NET | Apuntes + soluciones + prácticas |
| 📝 **UD03** · Desarrollo de páginas web dinámicas en .NET | Apuntes + soluciones + prácticas |
| 📝 **UD04** · Aplicaciones web híbridas y componentes de servidor | Apuntes + soluciones + prácticas |
| 📝 **UD05** · Desarrollo de servicios web en JVM | Apuntes + soluciones + prácticas |
| 🎬 **Presentaciones DWES** | Las transparencias de clase, también buscables |
| 🛒 **Proyectos de la tienda** | TiendaDawApi (.NET), su versión CQRS, la de microservicios, TiendaDawWeb y TiendaDawApi (Spring Boot) |
| 💬 **AulaChatNet** | El chat de aula con Blazor de la UD04 |

> 💡 Los **proyectos recomendados para cada unidad** están en el README de esa unidad: la IA tiene que mirarlos ahí antes de proponerte uno.

## 🛠️ Herramientas

| Herramienta | Estado | Para qué sirve |
| ----------- | ------ | -------------- |
| `list_sources` | ✅ disponible | Lista el material disponible: guía, unidades, presentaciones y proyectos |
| `get_unit` | ✅ disponible | Resumen de una unidad desde el README del profesor: contenidos, proyectos recomendados, vídeos y resultados de aprendizaje con sus criterios |
| `list_documents` | ✅ disponible | Muestra los ficheros reales de una fuente (apuntes, soluciones, prácticas) sin inventarse rutas |
| `search` | ✅ disponible | Busca dentro de los apuntes, presentaciones y código de una unidad |
| `read` | ✅ disponible | Trae el contenido literal de un apunte, transparencia o código, con su URL para citarlo |
| `list_updates` | ✅ disponible | Qué se ha publicado nuevo desde la última clase |

## 🚀 Cómo se usa

**Paso 1 · Añade el servidor a tu asistente**

En Claude, ChatGPT o el asistente que uses, añade un servidor MCP con esta dirección:

```
https://<tu-worker>.<cuenta>.workers.dev/mcp
```

> 🚧 *Dirección pendiente: se completará cuando el profesor publique la herramienta.*

**Paso 2 · Carga la skill de tu unidad**

La skill es el fichero de instrucciones que obliga a la IA a consultar el material antes de proponerte nada. El profesor te indicará cómo cargarla.

**Paso 3 · Pregunta con normalidad**

Por ejemplo: *"Hazme un formulario de login como el de clase"*.

La IA, siguiendo la skill, hará esto:

```
1. list_sources            → qué material hay
2. get_unit(UD03)          → qué se ha dado y qué proyectos tocan
3. search(unit=UD03)       → dónde se explica eso en mis apuntes
4. read(fichero concreto)  → lo lee entero
5. Propuesta de código     → SOLO AHORA, y según lo leído
```

Ese orden no es opcional: hasta que no recorra los pasos, la skill no le deja proponer código.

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
