# Tutorial: ejemplos de uso — qué puedes pedirle a tu IA

Ya tienes el [servidor MCP configurado](tutorial-mcp.md) y la
[skill de tu unidad](tutorial-skills.md) instalada. Este tutorial es la
**receta de cocina**: preguntas reales que puedes copiar y pegar, con lo que
ocurre por dentro y lo que vas a obtener.

> 🔑 **La idea en una línea**: mientras tus compañeros le preguntan a la IA
> «de memoria», tú le preguntas **a la clase** — y ella responde con los
> apuntes, las soluciones y los proyectos que se dieron en clase, citándote
> el fichero de cada cosa.

## Cómo leer cada ejemplo

Cada ejemplo tiene tres partes:

- **📌 La pregunta**: cópiala tal cual o adáptala a tu unidad.
- **🔧 Lo que hace por dentro**: la cadena de herramientas MCP que recorre
  (y que puedes ver desplegada en la conversación).
- **✅ Lo que obtienes**: la respuesta concreta, con origen citado.

---

## 1 · Codificar como en clase

### 1.1 · «Haz un formulario como los que hemos visto en clase»

**🔧 Por dentro**: `get_unit` → qué prácticas tocan → `search(unit=…, "formulario")`
→ localiza `13-formularios-web.md` y la solución 06 → `read` de `Login.cshtml`,
`Login.cshtml.cs` y `LoginInput.cs` → **ahora sí**, código.

**✅ Obtienes**: un formulario con las clases y el CSS de clase (`.formulario`,
`.campo`, validaciones con `data-val`, token antifalsificación), no un
formulario genérico de internet. Y un script de verificación que comprueba
el token, el retorno seguro y el mensaje único de error.

### 1.2 · «Crea una store central en Blazor»

**🔧 Por dentro**: `search("Blazor estado store")` en el material de tu unidad
y en el proyecto de referencia (`TiendaDawWeb.Shared.Blazor`).

**✅ Obtienes**: el patrón de estado central tal como se ve en clase — o, si
eso no se vio en esta unidad, la respuesta honesta: *«en clase no vimos esto»*
en vez de inventarse una arquitectura.

### 1.3 · «Programa un servicio con SignalR»

**🔧 Por dentro**: `search("SignalR hub")` → `read` de los hubs publicados
en el proyecto de referencia (`Shared/Hubs/`).

**✅ Obtienes**: un servicio al estilo del de clase (métodos, conexión y
seguridad del hub real), citando el fichero del que sale.

### 1.4 · «Ponme un ejercicio corto para hacer una API REST»

**🔧 Por dentro**: `get_unit` (qué toca en tu unidad) → `search("API REST")`
→ lee los enunciados y prácticas reales → redacta uno al mismo estilo y nivel.

**✅ Obtienes**: un enunciado corto como los de clase, con la misma forma de
entrega — y si las APIs no se dieron en tu unidad, te lo dice.

### 1.5 · «Muéstrame el algoritmo de ordenación visto en clase para arrays»

**🔧 Por dentro**: `search("ordenación arrays algoritmo")` en los apuntes de
tu módulo → `read` del apunte donde se explicó.

**✅ Obtienes**: **el** algoritmo que se vio en clase (con la notación y los
ejemplos del apunte), no cualquier ordenación que encuentre la IA.

---

## 2 · Repasar lo dado en clase

### 2.1 · «¿Cómo configuramos las dependencias en clase?»

**🔧 Por dentro**: `search("dependencias central package management")` →
`read` del apunte de configuración y de los `Directory.Packages.props` de
las soluciones.

**✅ Obtienes**: la forma exacta de clase de gestionar paquetes (una sola
versión por paquete, por entornos…), con el fichero donde está escrito.

### 2.2 · «¿Cuántas cachés conocemos y hemos usado?»

**🔧 Por dentro**: `search(unit=…, "caché")` → recorre apuntes de optimización
y proyectos → `read` de cada caso.

**✅ Obtienes**: el inventario completo de cachés de clase (en servidor,
`OutputCache`, caché de datos…) **cada una con su fichero**: dónde se explicó
y dónde se usó en un proyecto. Nada de listas genéricas de internet.

### 2.3 · «Dime los comandos para deshacer un commit vistos en clase»

**🔧 Por dentro**: `search("deshacer commit reset")` → la guía de emergencia
de tu módulo (la de «ante un error de Git, primero esto»).

**✅ Obtienes**: los comandos tal como se dieron, con sus advertencias del
apunte (qué borra trabajo y qué no) — la misma guía que usarías en clase si
te equivocas.

### 2.4 · «Explícame la diferencia entre MVC y Razor Pages como en clase»

**🔧 Por dentro**: `get_module` (resumen del módulo con sus unidades) o
`search("MVC Razor Pages comparativa")` → `read` del apunte dedicado a la
comparativa y a la tabla de decisión.

**✅ Obtienes**: la comparativa tal como se dio (ventajas de cada uno, cuándo
elegir cada arquitectura), con la tabla de decisión del apunte.

### 2.5 · «¿Qué es el patrón PRG y por qué se usa?»

**🔧 Por dentro**: `search("PRG post redirect get")` en los apuntes de
formularios y validación → `read` de la sección que lo explica.

**✅ Obtienes**: la explicación de clase (por qué un POST no debe devolver la
página directamente, qué evita) con su ejemplo del apunte.

### 2.6 · «¿Cómo se suben ficheros sin que me ataquen?»

**🔧 Por dentro**: `search("subida ficheros path traversal")` → `read` del
apunte de ficheros y almacenamiento.

**✅ Obtienes**: las reglas de seguridad de clase contra la manipulación de
rutas (y el ejemplo de código), citadas del apunte donde se vio.

### 2.7 · «¿Qué pasa si olvido el token antifalsificación en un formulario?»

**🔧 Por dentro**: `search("antifalsificación token CSRF")` → `read` de los
apuntes de validación y seguridad.

**✅ Obtienes**: la regla literal de clase (todo POST lleva su token; sin él,
el servidor responde 400) y el porqué, tal como se explicó.

---

## 3 · Trabajar con tu proyecto (lo local + lo de clase)

> 💡 Para estos, ten **tu proyecto abierto** en el asistente: él une tu
> código (que lo lee con sus herramientas de ficheros) con los criterios de
> clase (que trae el MCP).

### 3.1 · «Revisa si hemos seguido los tests de integración correctamente»

**🔧 Por dentro**: MCP → `search("tests integración")` + `read` de las
soluciones y del proyecto de referencia (cómo se hacen en clase: base de
tests, contenedores, aserciones) → después lee **tu** proyecto → compara.

**✅ Obtienes**: una revisión concreta: *«en clase se usa `TestContainers` y
base `EETestBase`; en tu proyecto falta X, y Y está bien»* — criterio real,
no opiniones.

### 3.2 · «Evalúa si la arquitectura de mi proyecto es la correcta»

**🔧 Por dentro**: `get_project("…")` (README y esqueleto real del proyecto
de referencia de tu unidad) → compara con la estructura de **tu** solución.

**✅ Obtienes**: una evaluación contra el modelo de clase: capas, separación
presentación/negocio/datos, dónde van validadores y configuración — con
referencia al patrón visto y a tu código.

### 3.3 · «Crea un diagrama de clases y un diagrama de actividad de mi código (o de este enunciado)»

**🔧 Por dentro**: lee tu código (o el enunciado que le pegues) → en los
apuntes y transparencias de tu módulo busca **cómo se dibujan en clase** los
diagramas → genera los diagramas en Mermaid.

**✅ Obtienes**: un diagrama de clases y uno de actividad **con las
convenciones de clase** (notación, nivel de detalle), a partir de tu código
real. Puedes pegarlo en tus apuntes o en la documentación.

### 3.4 · «Ponme la prueba de Playwright para esta página»

**🔧 Por dentro**: `search("Playwright pruebas navegador")` + `read` del
apunte de testing y de las soluciones que llevan proyecto E2E.

**✅ Obtienes**: un test de navegador con la forma de clase (selector,
espera, aserciones) y el mismo montaje que usan las soluciones.

---

## 4 · Corregir y entender tu código

> 💡 Para estos, ten **tu proyecto o tu práctica abiertos** en el asistente:
> el MCP trae el enunciado, el criterio y la solución de clase; tu fichero
> aporta el trabajo a corregir.

### 4.1 · «Enséñame la práctica 3 de la UD03, tal como está publicada»

**🔧 Por dentro**: `get_practice(unit=…, practice="3")` → devuelve el
enunciado **entero** con su URL de cita, más el listado de prácticas de la
unidad y las carpetas de soluciones. Sin necesidad de `list_documents` ni
`search`.

**✅ Obtienes**: el enunciado literal del profesor (con el título y el
formato reales de la práctica), listo para leerlo o para compararlo con lo
que has hecho.

### 4.2 · «Explícame el proyecto de clase de esta unidad»

**🔧 Por dentro**: `get_project("tiendadawweb")` → README completo del
proyecto (arquitectura, stack, tests) + esqueleto real del repo (carpetas,
soluciones `.sln`, proyectos `.csproj`, documentación).

**✅ Obtienes**: cómo está montado el proyecto de referencia de un vistazo —
capas, proyectos y dónde mirar — sin que el asistente tenga que recorrer el
repo a trozos. Si el nombre no es único, te da los encajes en vez de
elegir uno a ciegas.

### 4.3 · «Corrige mi práctica: ¿cumple el enunciado?»

**🔧 Por dentro**: `get_practice(unit=…, practice="…")` (el enunciado
literal) → `get_assessment(unit=…)` (entregables y soluciones de
referencia) → el asistente lee **tu** fichero → compara criterio por
criterio.

**✅ Obtienes**: una corrección contra el enunciado real de la unidad:
*cumples A y B, en C te falta X, y la solución oficial de clase hace Y
distinto* — con el fichero de referencia citado, no con opiniones.

### 4.4 · «Evalúa mi proyecto contra los RA y CCEE»

**🔧 Por dentro**: `get_assessment(unit=…)` → RA y CCEE **literales** del
profesor + prácticas entregables + carpetas de soluciones + apuntes y
proyectos de clase → el asistente contrasta ese kit con **tu** código.

**✅ Obtienes**: un veredicto criterio por criterio (*«RA3, criterio b):
cumple; criterio d): te falta…»*), citando el texto oficial y el fichero
donde sale. El servidor no ve tu código: lo lee el asistente y el criterio
lo pone el MCP.

### 4.5 · «Explícame este fragmento de mi código»

**🔧 Por dentro**: pega el fragmento (o deja abierto el fichero) → el
asistente lo lee y lo contrasta con el material (`search`/`read` del apunte
donde se vio) para explicarlo **con la terminología de clase**.

**✅ Obtienes**: la explicación del porqué de cada línea, anclada a lo visto
en clase — no un tour genérico de la sintaxis.

### 4.6 · «Para esta práctica, ¿mejor Razor o Blazor?»

**🔧 Por dentro**: `get_unit(unit=…)` (qué proyectos y prácticas tocan) +
`get_practice` (qué pide el enunciado) → el asistente compara las dos
opciones **según lo visto en tu unidad** y el enunciado concreto.

**✅ Obtienes**: una recomendación acotada a tu curso: qué opción encaja
con el enunciado, qué se vio en clase y qué no — en vez de una opinión
general de internet.

### 4.7 · «Pasa esta práctica de C# a Java»

**🔧 Por dentro**: `get_practice` (el enunciado literal) + `read` de las
soluciones de clase (la lógica real) → traduce manteniendo la estructura y
los patrones vistos.

**✅ Obtienes**: el mismo ejercicio con el patrón de clase (capas,
validaciones, nombres) trasladado — sabiendo además qué parte del enunciado
es de .NET y qué parte es transversal.

---

## 5 · Preparar la evaluación

### 5.1 · «¿Qué RA y CCEE estoy aplicando en este proyecto?»

**🔧 Por dentro**: `get_assessment(unit=…)` (o `list_outcomes(unit=…)` si
solo quieres los criterios) → los resultados de aprendizaje y criterios
**literales** de tu profesor → los contrasta con el código de tu
proyecto.

**✅ Obtienes**: un mapa *«tu proyecto cumple el RA3, criterios a), b) y e);
el criterio f) te falta»* — con el texto oficial delante, sin interpretarlo.

### 5.2 · «Hazme un simulacro de examen con 50 preguntas tipo test y 10 preguntas cortas»

**🔧 Por dentro**: `get_practice(unit=…, practice="test")` (el formato real
del test de clase) o `list_documents` → `search`/`read` de los apuntes de
la unidad → redacta el simulacro.

**✅ Obtienes**: un examen **con el formato y el estilo de los de clase**
(misma estructura de preguntas, mismo nivel), cubriendo el temario dado —
nada de preguntas de temas que aún no se hayan visto.

---

## 6 · El test de la honestidad

Estos dos existen a propósito: son la prueba de que la IA **no se inventa
cosas**.

### 6.1 · «Dime cómo hemos visto en clase las ventajas de Mongo sobre una base de datos SQL»

**🔧 Por dentro**: `search("Mongo")` en todo el material publicado.

**✅ Dos resultados posibles, ambos correctos**:

- Si Mongo se vio → te cita **dónde** (apunte, transparencia, proyecto).
- Si **no** se vio → dirá literalmente: *«en clase no vimos Mongo»* y te
  contará solo lo que sí se vio (bases relacionales, SQLite, PostgreSQL…).

Una IA sin el MCP te habría respondido una ficha preciosa de MongoDB… de un
curso que no es el tuyo.

### 6.2 · «Ventajas de GraphQL respecto a REST y ejemplos de diseño»

**🔧 Por dentro**: `search("GraphQL")` → mismo mecanismo.

**✅ Obtienes**: o las ventajas **tal como se vieron** (con el ejemplo de
diseño del material), o el aviso de que GraphQL no está en el material de
clase — y en ese caso, si quieres, lo estudias aparte **sabiendo que es
extra**.

---

## Consejos para sacarle más partido

- **Menciona tu unidad** («en la UD03 de DWES…»): la skill y las
  herramientas se acotan solas a lo que toca.
- **Pide citas**: «dime el fichero de donde sale eso» — `read` devuelve la
  URL de origen de cada cosa.
- **Pregunta por novedades** al empezar clase: *«¿qué ha cambiado desde la
  última vez?»* → `list_updates`.
- **Combina con tu código**: abre tu proyecto y pide comparaciones — el MCP
  pone el criterio de clase, tu fichero pone el resto.
- **Si te responde sin consultar**, repítelo: *«mira primero el material»*.
  Con la skill cargada, el flujo es obligatorio.

## Lo que no hará (y por qué está bien)

- **No responderá de temas que no se dieron en clase**: te lo dirá en su
  lugar (los ejemplos de Mongo y GraphQL).
- **No verá material no publicado** (`ejemplos/`, evaluación…): si algo no
  está publicado, no lo cita — mejor eso que inventárselo.
- **No se inventará reglas**: si algo no está en los apuntes, lo dice
  explícitamente.
- **No sustituye a entenderlo**: para usarlo con honestidad en tus
  entregas y citar el material, ver [Uso honesto y citación](uso-honesto.md).

---

📄 **Volver**: [configurar el MCP](tutorial-mcp.md) ·
[instalar las skills](tutorial-skills.md) · [README](../README.md)
