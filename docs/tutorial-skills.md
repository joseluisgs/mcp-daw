# Tutorial: cómo configurar y usar las skills del curso

Este tutorial explica cómo conseguir la skill de tu unidad, dónde ponerla en
cada asistente y cómo comprobar que el agente la obedece.

> 💡 **Antes que nada**: la skill manda al agente a usar el
> [servidor MCP](tutorial-mcp.md). Si aún no has configurado el servidor en
> tu asistente, hazlo primero — sin él, la skill no puede funcionar.

## ¿Qué es una skill?

En la analogía del [README](../README.md#-qué-es-mcp): el servidor MCP es la
carta del restaurante y el asistente es el camarero; **la skill es la ficha
que le dice al camarero en qué orden servir**. Es un fichero de instrucciones
(`SKILL.md`) que obliga al agente a:

1. Consultar el material del curso con las herramientas MCP
   (`list_sources` → `get_unit` → `list_outcomes` → `list_documents` →
   `search` → `read`), acortando con `get_practice`, `get_project` y
   `get_assessment` cuando la respuesta sale de una sola llamada.
2. Proponer código **solo después** de haberlo leído, y según lo publicado
   por el profesor.
3. No inventar reglas ni temas que no estén en el material.
4. Al evaluar o corregir, traer el criterio con `get_assessment` (RA y CCEE
   literales) y compararlo con el código local, criterio por criterio.

## Paso 1 · Consigue la skill de tu unidad

Las skills están en este repositorio, dentro de `skills/<módulo>/<unidad>/`:

```
skills/
├── DWES/UD01/SKILL.md   (2º de DAW — Desarrollo Web en Entorno de Servidor)
├── PROG/UD01/SKILL.md   (1º de DAW — Programación)
├── EDS/UD01/SKILL.md    (1º de DAW — Entornos de Desarrollo)
└── …
```

**Atajo en un comando** (OpenCode y Antigravity, que van en local): el repo
trae un instalador que hace los tres pasos de abajo de golpe —descarga,
renombra la carpeta y corrige el `name:` del frontmatter—, que son justo
los que rompen la carga si se hacen a mano:

```powershell
# Si tienes el repo clonado:
node scripts/instalar-skill.mjs dwes-UD03 --destino .opencode/skills

# Sin clonar nada (PowerShell): descarga el script y ejecútalo:
irm https://raw.githubusercontent.com/joseluisgs/mcp-daw/main/scripts/instalar-skill.mjs -OutFile instalar-skill.mjs
node instalar-skill.mjs dwes-UD03 --destino .opencode/skills
```

Cambia `dwes-UD03` por tu unidad y ajusta el destino a tu asistente (tabla
del paso 2): `.opencode/skills` (OpenCode), `.agents/skills` (Antigravity),
`.claude/skills` (Claude Code); sin `--destino` la instala en el directorio
actual. Para **ChatGPT y claude.ai** (nube) no hay instalador: siguen los
pasos manuales de abajo (ZIP).

1. Descarga la carpeta de tu unidad (por ejemplo `skills/DWES/UD03/`) con
   **Code → Download ZIP** o `git clone` del repositorio.
2. **Renombra la carpeta** con el prefijo del módulo en minúsculas y guion:
   `dwes-UD03`. Así no choca con la skill de otro módulo y cumple las reglas
   de identificador de todos los asistentes (minúsculas, números y guiones).
3. Abre el `SKILL.md` y ajusta el `name` del frontmatter para que coincida
   con el nombre de la carpeta:

   ```yaml
   ---
   name: dwes-UD03        # ← antes: «DWES UD03»; debe coincidir con la carpeta
   description: >
     …
   ```

   > ⚠️ En VS Code (Copilot) un `name` que no coincida con la carpeta o que
   > tenga mayúsculas o espacios hace que la skill **no se cargue en silencio**.
   > Ajustarlo como arriba lo deja bien en todas las plataformas.

> 💡 El nombre de la carpeta **es** el identificador de la skill: si lo
> cambias, cambia también la forma de invocarla.

## Paso 2 · Ponla donde la busque tu asistente

Cada asistente busca las skills en sus propias carpetas. Elige la tuya:

| Asistente | En este proyecto | En todos tus proyectos | Cómo invocarla |
| --------- | ---------------- | ---------------------- | -------------- |
| **OpenCode** | `.opencode/skills/dwes-UD03/` | `~/.config/opencode/skills/dwes-UD03/` | Sola, o en tu mensaje: `@dwes-UD03` |
| **Claude Code** | `.claude/skills/dwes-UD03/` | `~/.claude/skills/dwes-UD03/` | Sola, o `/dwes-UD03` |
| **Claude** (claude.ai / escritorio) | Sube la carpeta en ZIP (ver abajo) | En tu cuenta, sincronizada | Sola, desde la lista de skills |
| **ChatGPT** | Sube la carpeta en ZIP (ver abajo) | En tu espacio de trabajo | Sola, o `@dwes-UD03` |
| **Cursor** | `.cursor/skills/dwes-UD03/` | `~/.cursor/skills/dwes-UD03/` | Sola |
| **Antigravity** | `.agents/skills/dwes-UD03/` | `~/.gemini/config/skills/dwes-UD03/` | Sola, o `/dwes-UD03` |
| **VS Code** (Copilot) | `.github/skills/dwes-UD03/` | `~/.copilot/skills/dwes-UD03/` | Sola, o `/dwes-UD03` desde el chat |

En todos los casos: **la carpeta contiene el `SKILL.md` directamente** (sin
carpetas intermedias de más).

### Claude (claude.ai y app de escritorio)

Las skills se suben como plugin en ZIP:

1. Comprime la carpeta `dwes-UD03/` en un `.zip`.
2. Ve a **Plugins** en la barra lateral (o **Customize → Skills**).
3. **Add** → **Upload plugin** → selecciona el ZIP.
4. Actívala con el interruptor que aparece al lado.

Las skills que añades a tu cuenta de claude.ai te acompañan en la web, la
app de escritorio y Claude Code (con la misma cuenta).

### ChatGPT

1. Ve a **Plugins** → pestaña **Skills** → **Add** → **Upload from your
   computer** y sube el ZIP de la carpeta.
2. Actívala cuando aparezca en tu lista.

> ⚠️ Las skills de ChatGPT dependen del plan y de los ajustes de tu espacio
> de trabajo (en espacios de trabajo pueden estar desactivadas por defecto y
> activarlas el propietario). Siguen el estándar abierto *Agent Skills*, así
> que la misma carpeta sirve en los demás asistente.

### VS Code (Copilot)

Además de copiar la carpeta a `.github/skills/` (proyecto) o
`~/.copilot/skills/` (personal), puedes crearla desde el editor:

1. Paleta de comandos → **Chat: Open Customizations** → **Skills**.
2. **New Skill (+)** junto a **Workspace** (proyecto) o **User** (personal).
3. Pega el contenido del `SKILL.md` de tu unidad y guarda.

## Paso 3 · Cómo funciona (por qué no gasta contexto)

Al inicio de la conversación, el asistente **solo ve el `name` y la
`description`** de cada skill instalada — no el cuerpo entero. Cuando tu
petición encaja con la descripción (o tú la invocas a mano), carga las
instrucciones completas y empieza a seguirlas.

Por eso la **descripción** es lo que hace que la skill se active sola: la de
cada unidad dice explícitamente para qué módulo y unidad sirve.

## Paso 4 · Verifica que funciona

1. Abre una **conversación nueva** (para que descubra las skills recién
   instaladas).
2. Pregunta algo de la unidad, por ejemplo: *"Hazme un formulario de login
   como el de clase"*.
3. Observa el orden: **primero** debe llamar a `list_sources`, `get_unit`,
   `search` y `read` — **y solo después** proponer código. Si responde de
   memoria sin tocar el material, revisa [solución de problemas](#solución-de-problemas).
4. Comprueba que la invocación manual funciona: escribe `/` (o `@` en
   OpenCode/ChatGPT) y debe aparecer `dwes-UD03` en la lista.

## Solución de problemas

| Síntoma | Qué mirar |
| ------- | --------- |
| No aparece al escribir `/` o `@` | Revisa la ruta: debe terminar en `.../dwes-UD03/SKILL.md`, sin carpetas de más. En Antigravity solo se mira un nivel dentro de `skills/`. |
| No se carga (silenciosamente) en VS Code | El `name` del frontmatter debe coincidir con la carpeta y ser en minúsculas con guiones (`dwes-UD03`). |
| Instalada, pero el agente no la usa sola | Ajusta la `description` para que diga claramente cuándo usarla, o invócala a mano con `/dwes-UD03`. |
| La usa, pero no llama al material | Comprueba que el [servidor MCP](tutorial-mcp.md) está configurado y conectado: la skill da ordenes, pero las cumplen las herramientas. |
| Cargó una versión antigua | Vuelve a copiar la carpeta (o a subir el ZIP) y abre conversación nueva. |

---

📄 **Volver**: [tutorial de configuración del MCP](tutorial-mcp.md) ·
[README del proyecto](../README.md)
