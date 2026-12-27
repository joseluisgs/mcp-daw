// Troceado de prosa (apuntes, README, docs de proyectos): una sección por
// título `##` — es el corte natural de tus apuntes y da fragmentos con
// sentido completo para citar.

export interface Trozo {
  titulo: string | null;
  texto: string;
}

export interface Extraccion {
  titulo: string | null;
  trozos: Trozo[];
}

export function extractMarkdown(contenido: string): Extraccion {
  const limpio = quitarFrontmatter(contenido);
  const lineas = limpio.split("\n");

  let titulo: string | null = null;
  const trozos: Trozo[] = [];
  let actual: string[] = [];
  let tituloActual: string | null = null;

  const guardado = (): void => {
    const texto = actual.join("\n").trim();
    if (texto) trozos.push({ titulo: tituloActual, texto });
    actual = [];
    tituloActual = null;
  };

  for (const linea of lineas) {
    const encabezado = /^(#{1,3})\s+(.*)$/.exec(linea.trim());
    if (encabezado) {
      guardado();
      tituloActual = encabezado[2].trim();
      if (!titulo && encabezado[1].length === 1) titulo = tituloActual;
      continue;
    }
    actual.push(linea);
  }
  guardado();

  // Fichero sin ningún título: el primero sirve como título del documento.
  if (!titulo && trozos.length > 0) titulo = trozos[0].titulo;
  return { titulo, trozos };
}

/** El frontmatter YAML de Slidev/Markdown se tira: es maquillaje, no contenido. */
export function quitarFrontmatter(contenido: string): string {
  if (!contenido.startsWith("---")) return contenido;
  const fin = contenido.indexOf("\n---", 3);
  return fin === -1 ? contenido : contenido.slice(fin + 4);
}
