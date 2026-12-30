# FAQ para el aula virtual (Moodle) — MCP del curso

> Texto listo para pegar en el foro o en el anuncio del aula virtual.
> Trabaja igual en **OpenCode, ChatGPT, Antigravity y Claude**: solo cambia
> dónde se pega la URL y dónde se guarda la skill, y para eso está el
> tutorial.

---

## ❓ Preguntas rápidas

**1 · No me aparece el servidor en mi asistente**
Comprueba que la URL es **exacta**, incluido `/mcp` al final:
`https://mcp-daw.joseluisgs.workers.dev/mcp`. Cada asistente tiene su
apartado en el [tutorial de configuración](https://github.com/joseluisgs/mcp-daw/blob/main/docs/tutorial-mcp.md)
(OpenCode, ChatGPT, Antigravity, Claude…). Tras guardar, muchos asistentes
hay que **reiniciar o recargar**.

**2 · Se conecta pero nunca veo que llame a herramientas**
Pide algo que solo se pueda responder con el material («¿qué hay en la
UD03 de DWES?») y **despliega la llamada** en la respuesta. Si responde de
memoria sin ninguna llamada, revisa permisos: la primera vez muchos
asistentes piden **aprobar las herramientas**.

**3 · Me pide iniciar sesión (OAuth)**
Este servidor **no tiene usuarios ni contraseña**: elige «sin inicio de
sesión» / «no sign-in» si te lo ofrece.

**4 · ¿Dónde pongo la skill de mi unidad?**
Sigue el [tutorial de skills](https://github.com/joseluisgs/mcp-daw/blob/main/docs/tutorial-skills.md):

- **OpenCode y Antigravity** (en local): un comando lo instala todo
  (descarga, renombra y corrige el nombre):
  `node scripts/instalar-skill.mjs dwes-UD03 --destino .opencode/skills`
  (en Antigravity, `--destino .agents/skills`).
- **ChatGPT y claude.ai** (nube): subes la carpeta de tu unidad en **ZIP**
  desde la sección de skills/plugins.

El nombre de la carpeta **es** el identificador (`dwes-UD03`): si lo cambias,
cambia también cómo se invoca.

**5 · ¿Y si la skill no se carga o no la veo?**
Lo normal en algunos asistentes es invocarla a mano: `@dwes-UD03` en
OpenCode y ChatGPT, `/dwes-UD03` en Antigravity, o elegirla de la lista en
claude.ai. Si aun así no aparece, revisa el nombre de la carpeta y
reinicia el asistente.

**6 · ¿Esto es hacer trampas?**
No: el MCP **no responde de internet, responde de vuestro material** —
apuntes, prácticas, soluciones y proyectos de clase, citando el fichero de
donde sale cada cosa. Y si algo no se dio en clase, lo dice: *«en clase no
vimos esto»*. La skill obliga a mirar el material **antes** de proponer
código; usarlo para copiar sin entender es perderse lo único que esto
aporta. La parte de entender sigue siendo vuestra.

**7 · Responde algo que no es de mi curso / cita ficheros raros**
Algo no está bien conectado: despliega la llamada a herramienta (debe verse
`list_sources`, `search`, `read`…) y comprueba la URL. La respuesta
correcta **cita ficheros y repositorios reales**; si no los cita, no está
usando el servidor.

**8 · ¿Funciona desde el móvil o en cualquiera de los cuatro?**
Sí: el servidor es remoto por HTTPS, igual en OpenCode, ChatGPT,
Antigravity y Claude. Lo único que cambia es el paso de configuración.

---

## 🔗 Enlaces

- [Configurar el MCP en tu asistente](https://github.com/joseluisgs/mcp-daw/blob/main/docs/tutorial-mcp.md)
- [Instalar la skill de tu unidad](https://github.com/joseluisgs/mcp-daw/blob/main/docs/tutorial-skills.md)
- [Ejemplos de qué se le puede pedir](https://github.com/joseluisgs/mcp-daw/blob/main/docs/tutorial-ejemplos.md)
- ¿Sigue sin funcionar? Escribe en el foro con **tu asistente + qué
  pasos hiciste + qué viste** (o una captura de la llamada desplegada).
