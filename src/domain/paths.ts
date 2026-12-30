// Utilidades puras de rutas para comparar y presentar ficheros del repo.
// Sin red ni D1: aquí vive lo que es lógica de cadena, no de servicios.

/** Minúsculas y sin acentos: "03-Práctica" → "03-practica". */
export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Carpetas de primer nivel bajo `soluciones/` (sin volcar cada fichero).
 * Compartido por get_practice y get_assessment: las dos responden la misma
 * pregunta del agente («¿dónde está la solución?») con la misma forma.
 */
export function carpetasSolucion(
  tree: Array<{ path: string; type: string }>,
): string[] {
  const carpetas = new Set<string>();
  for (const item of tree) {
    if (item.type !== "file" || !item.path.startsWith("soluciones/")) continue;
    const partes = item.path.split("/");
    carpetas.add(partes.length > 2 ? `${partes[0]}/${partes[1]}/` : "soluciones/");
  }
  return [...carpetas].sort();
}
