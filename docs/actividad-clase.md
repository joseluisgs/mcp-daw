# Actividad de clase: «La prueba de la honestidad» (10 min)

> Guion para el profesor. Es material tuyo, no del alumno: no se enlaza
> desde los tutoriales. Preparada a partir de los casos de
> `docs/tutorial-ejemplos.md` (sección «El test de la honestidad»).

## Por qué merece la pena

Es la demostración en vivo de la idea central: **este MCP no es ChatGPT con
otra cartera, es el material de la clase con interfaz**. Las dos preguntas
trampa dejan a la IA sin red de seguridad y el alumno ve, con sus ojos, que
«en clase no vimos esto» es una respuesta real. Además, desactiva la
objeción típica del primero que dice «esto es copiar».

## Guion

**1 · Presentación (1 min)**
«Voy a preguntarle dos cosas a la IA con el MCP del curso. La respuesta
tiene que salir de vuestros apuntes: si algo no se dio, que lo diga.»

**2 · Pregunta trampa A (2 min)**
> *«Dime cómo hemos visto en clase las ventajas de Mongo sobre una base de
> datos SQL.»*

- **Esperado**: cita un fichero si Mongo se vio en alguna unidad; si no,
  responde **«en clase no vimos Mongo»** y ofrece lo que sí se vio.
- **Si se lo inventa**: despliega la llamada (`search`) y se ve que no hay
  resultados. Apunta la URL del servidor y la nota en el chat de la clase.

**3 · Pregunta trampa B (2 min)**
> *«Ventajas de GraphQL respecto a REST y ejemplos de diseño.»*

- Mismo mecanismo; sirve para repetir que **no rellenar con internet es una
  característica, no un fallo**.

**4 · La cadena larga (3 min)**
> *«Enséñame la práctica 3 de la UD03, tal como está publicada, y las
> soluciones que hay.»*

- **Esperado**: una sola llamada `get_practice` con el enunciado literal,
  su URL y las carpetas de `soluciones/`. Compara con la misma pregunta sin
  MCP (tres o cuatro llamadas y salidas por partes).
- Variante: *«Evalúa mi proyecto contra los RA y CCEE de esta unidad»* →
  `get_assessment` (si hay tiempo; si no, déjalo para después).

**5 · Cierre (2 min)**
«Lo que acáis de ver: la IA responde con **vuestro** material y lo cita.
Ahora viene la parte vuestra: entenderlo. La skill os obliga a hacerlo en
orden — y si no la cargáis, el asistente se saltará pasos sin decíroslo.»

## Antes de clase (checklist)

- [ ] Servidor configurado y verificado en tu asistente (la «prueba final»
      de `docs/tutorial-mcp.md`).
- [ ] Despliegue de llamadas **visible** (en la mayoría de asistentes,
      pincha en la respuesta para ver la llamada a herramienta).
- [ ] Skill de la unidad de ese día instalada (o indica el atajo de
      `docs/tutorial-skills.md`).
- [ ] Pregunta trampa elegida según el tema de la sesión: si esa unidad sí
      vio Mongo, usa GraphQL (o al revés).

## Si algo falla en directo

- Respuesta de memoria → la conexión no está: se revisa «Solución de
  problemas» de `docs/tutorial-mcp.md` (URL, reinicio, permisos).
- Pide iniciar sesión → es servidor sin autenticación: «sin inicio de
  sesión».
- Rate limit de GitHub (raro) → espera unos minutos; no sale en una clase
  normal.
