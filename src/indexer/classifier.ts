// Clasifica cada fichero por extensión y contenido — NUNCA por nombre de
// carpeta. Así funciona con las carpetas actuales del profesor (doc, ejemplos,
// soluciones, practicas…) y con las que añada mañana, sin tocar código.
import {
  BINARY_EXTENSIONS,
  CODE_EXTENSIONS,
  extension,
  IGNORE_DIR_PARTS,
  IGNORE_FILES,
} from "../domain/extensions";
import { SLIDES_REPO } from "../sources";

export type ContentKind = "prose" | "slides" | "code" | "binary" | "ignore";

/** ¿Está en una carpeta de build/dependencias o es un fichero de relleno? */
export function isIgnored(path: string): boolean {
  const ruta = `/${path.replace(/\\/g, "/")}`;
  if (IGNORE_DIR_PARTS.some((part) => ruta.includes(part))) return true;
  const nombre = path.split("/").pop() ?? "";
  return IGNORE_FILES.has(nombre);
}

/**
 * Decide el tipo de un fichero. `contenido` es opcional: solo hace falta para
 * detectar presentaciones Slidev que no estén en el repo esperado (el frontmatter
 * con `theme:`/`layout:` es la firma inequívoca).
 */
export function classifyFile(
  repo: string,
  path: string,
  contenido?: string,
): ContentKind {
  if (isIgnored(path)) return "ignore";

  const ext = extension(path);
  if (BINARY_EXTENSIONS.includes(ext)) return "binary";

  if (ext === ".md" || ext === ".txt" || ext === ".rst") {
    // Repo de presentaciones → todo su markdown es transparencia.
    // Repo de transparencias (configurable: algún año puede no haberlo).
    if (SLIDES_REPO && repo === SLIDES_REPO) return "slides";
    if (contenido && esFrontmatterSlidev(contenido)) return "slides";
    return "prose";
  }

  if (CODE_EXTENSIONS.has(ext)) return "code";
  // Sin extensión reconocida (fichero raro): mejor no indexarlo que meter
  // ruido — se registra como binario para que aparezca en list_documents.
  return "binary";
}

function esFrontmatterSlidev(contenido: string): boolean {
  if (!contenido.startsWith("---")) return false;
  const cabecera = contenido.slice(0, 600);
  return /\b(theme|layout):/.test(cabecera);
}
