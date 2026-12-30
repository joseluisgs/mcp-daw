# Tutorial: cómo configurar y usar el MCP del curso

Este tutorial explica, paso a paso y por asistente, cómo conectar tu IA al
servidor MCP del curso y comprobar que funciona. Si solo quieres el resumen:
**la dirección es la misma para todos los asistentes**:

```
https://mcp-daw.joseluisgs.workers.dev/mcp
```

No pide usuario ni contraseña: solo expone material público del profesor.
Es un servidor remoto accesible por HTTPS, así que sirve igual en la nube
(ChatGPT, claude.ai) que en tu equipo (Claude Code, OpenCode, VS Code…).

> 💡 **¿Qué es esto?** MCP es un estándar para que las IA conecten con
> herramientas externas (ver [README](../README.md#-qué-es-mcp)). Una vez
> conectado, tu asistente tendrá acceso a las herramientas de material del
> curso: `list_sources`, `get_unit`, `get_module`, `list_outcomes`,
> `get_practice`, `get_project`, `get_assessment`, `list_documents`,
> `search`, `read` y `list_updates`.

## Índice

- [Configuración por asistente](#configuración-por-asistente)
  - [OpenCode](#opencode)
  - [Claude Code](#claude-code)
  - [Claude (claude.ai y app de escritorio)](#claude-claudeai-y-app-de-escritorio)
  - [ChatGPT](#chatgpt)
  - [VS Code (GitHub Copilot)](#vs-code-github-copilot)
  - [Cursor](#cursor)
  - [Antigravity](#antigravity)
- [Cómo verificar que funciona](#cómo-verificar-que-funciona)
- [Qué se puede hacer (y cómo)](#qué-se-puede-hacer-y-cómo)
- [Solución de problemas](#solución-de-problemas)

## Configuración por asistente

Elige tu asistente. En todos los casos, la URL es la misma.

### OpenCode

La forma más cómoda es la línea de comandos:

```sh
opencode mcp add mcp-daw --global --url https://mcp-daw.joseluisgs.workers.dev/mcp
```

- `--global` lo deja disponible en todos tus proyectos; quítalo si solo lo
  quieres en el proyecto actual.
- Comprueba que se ha registrado con `opencode mcp list`.

Si prefieres editarlo a mano, es la misma configuración que escribe el
comando, en `opencode.json` de la raíz del proyecto (o en
`~/.config/opencode/opencode.json` para todos tus proyectos):

```json
{
  "mcp": {
    "servers": {
      "mcp-daw": {
        "type": "remote",
        "url": "https://mcp-daw.joseluisgs.workers.dev/mcp"
      }
    }
  }
}
```

OpenCode recarga la configuración al guardar; no hace falta reiniciar. Si
algún día te pide iniciar sesión (OAuth), escribe `/mcps` en el chat,
selecciona el servidor y entra — este servidor no necesita autenticación, así
que no debería pedirte nada.

### Claude Code

Desde la terminal, en el directorio de tu proyecto:

```sh
claude mcp add --transport http mcp-daw https://mcp-daw.joseluisgs.workers.dev/mcp
```

- Sin `--scope`, se guarda solo para ese proyecto; añade `--scope user` para
  usarlo en todos tus proyectos, o `--scope project` para escribir un
  `.mcp.json` en la raíz y compartirlo con quien trabaje contigo.
- Dentro de la sesión, escribe `/mcp` para ver el estado del servidor.

### Claude (claude.ai y app de escritorio)

Claude conecta desde la nube, así que solo necesita la URL:

1. Abre el directorio de conectores: <https://claude.ai/customize/connectors>.
2. Pulsa **Add** → **Add custom connector**.
3. Pega la URL del servidor y, si te lo pide, un nombre (`mcp-daw`).
4. Revisa el nombre y el método de acceso: déjalo como lo detecte (**Detected**)
   o elige **No sign-in** — este servidor no pide credenciales.
5. Pulsa **Add** y luego **Connect**.

En planes de organización, lo añade un Owner desde **Organization settings >
Connectors**; los demás miembros lo verán en su lista y solo tienen que
conectar.

Para activarlo o desactivarlo en una conversación: botón **+** de la caja de
mensaje → **Connectors** → interruptor de `mcp-daw`.

### ChatGPT

ChatGPT solo admite servidores **remotos por HTTPS** (el nuestro lo es):

1. Ve a **Plugins** (en Ajustes del chat).
2. Pulsa el botón **+** → **Add custom MCP server**.
3. Escribe un nombre (`mcp-daw`) y, en **Connection**, la URL del servidor.
4. Configura la autenticación: este servidor no la necesita.
5. Marca la casilla de aviso de riesgo (**I understand and want to
   continue**) y pulsa **Create as a plugin**.
6. Revisa las herramientas detectadas y créalo.

> ⚠️ La disponibilidad de plugins/conectores personalizados depende del plan
> y de los ajustes de tu espacio de trabajo. Si no ves la opción, tu cuenta
> no la tiene habilitada.

### VS Code (GitHub Copilot)

Con **Copilot** seleccionado como destino de la sesión:

1. Paleta de comandos (`Ctrl+Shift+P` / `Cmd+Shift+P`) →
   **Chat: Open Customizations**.
2. Selecciona **MCP Servers** → **Add Server (+)** en el grupo **User**
   (o **Workspace** si quieres compartirlo con el proyecto).
3. Elige **HTTP** y pega la URL del servidor.
4. Escribe un identificador único, por ejemplo `mcp-daw`.
5. Elige **Global** → **Copilot Global** para usarlo en todos tus espacios de
   trabajo.

También puedes ejecutar **MCP: Add Server** desde la paleta de comandos, que
lanza el mismo asistente guiado. Si prefieres el fichero, la opción
**Workspace** escribe un `.mcp.json` en la raíz del proyecto:

```json
{
  "servers": {
    "mcp-daw": {
      "type": "http",
      "url": "https://mcp-daw.joseluisgs.workers.dev/mcp"
    }
  }
}
```

### Cursor

Crea el fichero `.cursor/mcp.json` en la raíz de tu proyecto (o
`~/.cursor/mcp.json` para todos tus proyectos):

```json
{
  "mcpServers": {
    "mcp-daw": {
      "type": "http",
      "url": "https://mcp-daw.joseluisgs.workers.dev/mcp"
    }
  }
}
```

Guarda y Cursor lo cargará. Asegúrate de que las herramientas del servidor
estén activadas en los ajustes del chat (donde se listan los MCP
disponibles).

### Antigravity

La forma más rápida, desde la terminal:

```sh
agy mcp add --type http mcp-daw https://mcp-daw.joseluisgs.workers.dev/mcp
```

O edita el fichero de configuración — `~/.gemini/config/mcp_config.json`
para todos los proyectos, o `.agents/mcp_config.json` dentro de tu espacio de
trabajo:

```json
{
  "mcpServers": {
    "mcp-daw": {
      "serverUrl": "https://mcp-daw.joseluisgs.workers.dev/mcp"
    }
  }
}
```

Los servidores remotos de Antigravity usan Streamable HTTP (el nuestro, sí).
A la primera vez que el agente quiera usar una herramienta, te pedirá
aprobación: revísala y aprueba.

## Cómo verificar que funciona

La respuesta correcta **no es una respuesta plausible, es una llamada a
herramienta visible**. Haz una pregunta que solo se pueda responder con el
material del curso y despliega la llamada en la conversación:

> *"¿Qué material hay disponible del módulo de Entornos de Desarrollo?"*

Lo que debes ver: el asistente ejecuta `list_sources` (y probablemente
`get_module` o `get_unit`) **antes** de responder, y la respuesta cita
ficheros y repositorios reales. Si responde de memoria y no hay ninguna
llamada a herramienta, la conexión no está funcionando: revisa
[solución de problemas](#solución-de-problemas).

Otra prueba rápida:

> *"Busca en los apuntes de la UD03 de DWES cómo se configura la
> autenticación y muéstrame el trozo exacto."*

Aquí debe encadenar `search` → `read` y devolver un fragmento literal con su
URL de origen.

Y si has instalado la [skill de tu unidad](tutorial-skills.md), la prueba de
que **se carga** (si no, el asistente se salta pasos sin que te des cuenta):

> *"Carga la skill dwes-UD03 y, siguiendo su flujo, dime qué prácticas
> publica la UD03 de DWES."*

Debes ver la skill **invocada** en la conversación y después la llamada
`get_practice` antes de responder. Si no la carga sola, invócala a mano:
`@dwes-UD03` en **OpenCode** y **ChatGPT**, `/dwes-UD03` en **Antigravity**,
o elige la skill de la lista en **claude.ai**. Que no la cargue sola es lo
normal en algunos asistentes, no un fallo tuyo.

## Qué se puede hacer (y cómo)

Una vez conectado, el asistente dispone de estas herramientas (las mismas
en todos los asistentes):

| Herramienta | Para qué sirve |
| ----------- | -------------- |
| `list_sources` | Lista el material disponible: guía, unidades, presentaciones y proyectos |
| `get_unit` | Resumen de una unidad desde el README del profesor: contenidos, proyectos recomendados, vídeos y resultados de aprendizaje con sus criterios |
| `get_module` | Resumen de un módulo desde su guía: unidades publicadas, resultados de aprendizaje y evaluación |
| `list_outcomes` | Resultados de aprendizaje y criterios de evaluación de una unidad o módulo, tal como los describe el profesor |
| `get_practice` | Enunciado directo de una práctica, test o cuestionario de una unidad, con el listado de prácticas y las carpetas de soluciones |
| `get_project` | Ficha de un proyecto integrador: README completo y esqueleto real del repo (carpetas, soluciones, proyectos y documentación) |
| `get_assessment` | Kit de evaluación de una unidad: RA y CCEE literales, prácticas entregables, soluciones de referencia, apuntes y proyectos de clase |
| `list_documents` | Muestra los ficheros reales de una fuente (apuntes, soluciones, prácticas) sin inventarse rutas |
| `search` | Busca dentro de los apuntes, presentaciones y código de una unidad |
| `read` | Trae el contenido literal de un apunte, transparencia o código, con su URL para citarlo |
| `list_updates` | Qué se ha publicado nuevo desde la última clase |

Ejemplos de peticiones que funcionan bien:

- *"Enséñame el enunciado de la práctica 02 de Programación UD03, tal como
  está publicado."* → `get_practice`.
- *"¿Qué proyectos de referencia se dan en la UD04 de DWES?"* → `get_unit`.
- *"Explícame el proyecto integrador de esta unidad."* → `get_project`.
- *"Evalúa mi proyecto contra los criterios de la UD03 de DWES."* →
  `get_assessment` (y el asistente compara con el código de tu equipo).
- *"¿Qué he perdido desde la última clase?"* → `list_updates`.
- *"Resume los criterios de evaluación del módulo de EDS."* →
  `get_module` + `list_outcomes`.

Para que el asistente **no se salte temas ni invente reglas**, lo ideal es
añadir además la [skill de tu unidad](tutorial-skills.md): la skill le obliga
a recorrer las herramientas en orden antes de proponer código.

## Solución de problemas

| Síntoma | Qué mirar |
| ------- | --------- |
| El servidor no aparece en la lista | Revisa la URL (tiene que ser exacta, con `/mcp` al final) y el ámbito de la configuración (proyecto vs. global). En algunos asistente hay que reiniciar o recargar tras guardar la configuración. |
| Aparece, pero nunca llama a herramientas | Pide algo que exija el material («¿qué hay en la UD03 de DWES?») y despliega la llamada. Si el asistente responde de memoria, revisa permisos/aprobaciones de herramientas: muchos asistente piden confirmación la primera vez. |
| Te pide iniciar sesión (OAuth) | Este servidor no necesita autenticación: elige «sin inicio de sesión» / «no sign-in» si tu asistente lo ofrece. |
| En ChatGPT no aparece la opción de añadir servidor | Depende del plan y de los ajustes del espacio de trabajo; además, ChatGPT solo admite servidores remotos (este lo es). |
| Error de conexión o timeout | Comprueba la URL en el navegador: debe devolver una respuesta del servidor, no un error. Si tu red bloquea salientes, el servidor necesita salir por HTTPS (puerto 443). |
| Quiero empezar de cero | Elimina la configuración del servidor en tu asistente (la lista de MCP suele tener opción de desactivar/desinstalar) y vuelve a añadirla con los pasos de arriba. |

---

📄 **Siguiente paso**: [cargar la skill de tu unidad](tutorial-skills.md) para
que el asistente siga el flujo obligatorio antes de proponerte código.
