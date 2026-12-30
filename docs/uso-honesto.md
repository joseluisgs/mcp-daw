# Uso honesto: cómo citar este material en tus entregas

> El MCP no es una fuente nueva: es la ventana a **vuestro material**. Lo
> que se cita es el material del profesor (apunte, práctica, README de la
> unidad) y la forma de decir de dónde salió es la de abajo.

## Qué es y qué no es

- **Es**: consultar los apuntes, prácticas, soluciones y proyectos de clase
  a través de la IA, con la IA citando el fichero de cada cosa.
- **No es**: una fuente aparte parecida a internet: no publica nada nuevo;
  todo lo que devuelve ya está en los repositorios del curso.
- Si algo no está en el material, la respuesta lo dice («en clase no vimos
  esto»): no lo presentes como si lo hubiera dado la clase.

## Formato de cita (cita funcional)

Cuando una respuesta se base en material del MCP y lo vayas a usar en un
trabajo o práctica, anota la cita así:

```
mcp-daw → <herramienta>(<parámetros>) → <fichero> (<repositorio>, <fecha>)
```

Ejemplos:

- `mcp-daw → get_practice(dwes-UD03, "03") → practicas/03-practica-tienda-funkos.md (DesarrolloWebEntornosServidor-03-2026-2027, 30-12-2026)`
- `mcp-daw → read(dwes-03, 15-validaciones-seguridad.md) → https://github.com/joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027/blob/main/15-validaciones-seguridad.md (30-12-2026)`
- `mcp-daw → get_assessment(dwes-UD03) → RA5 y sus CCEE, README de la unidad (30-12-2026)`

Todo lo necesario para montar la cita te lo da la propia herramienta:
`path`, `url` (en `read`) y `source_id`. No lo inventes: cópialo de la
respuesta.

## Modelo de declaración (si tu entrega pide declarar el uso de la IA)

> En este trabajo he consultado el material del curso a través del servidor
> MCP del módulo (mcp-daw), citando en cada apartado el fichero de origen
> con el formato indicado. Las explicaciones y la interpretación del código
> son mías.

Ajusta el texto a lo que pida cada entrega: **las normas de uso de la IA en
cada evaluación las fija el profesor**; si dudas, pregunta antes de
entregar.

## Cómo no usarlo

- No firmes como tuyo un texto que no entiendas: el objeto de esto es que
  la IA te muestre el material, no sustituir a entenderlo.
- No cites ficheros que no hayas visto: si la respuesta no trae `path` y
  `url`, no hay cita posible.
- Si la respuesta cita algo que no encuentras en el repositorio, no la uses:
  algo falla en la conexión (ver «Solución de problemas» del tutorial).
