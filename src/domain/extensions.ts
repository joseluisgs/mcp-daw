// Extensiones compartidas entre `read` (para rechazar binarios) y el
// clasificador del indexador: una sola lista, un solo sitio donde ampliarla.

export const BINARY_EXTENSIONS = [
  ".pdf", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico",
  ".zip", ".rar", ".7z", ".gz", ".exe", ".dll", ".jar", ".class",
  ".mp3", ".mp4", ".avi", ".woff", ".woff2", ".ttf", ".eot",
];

// Carpetas de build y de dependencias: ni se registran en el árbol.
export const IGNORE_DIR_PARTS = [
  "/bin/", "/obj/", "/node_modules/", "/.git/", "/dist/",
  "/.wrangler/", "/.vs/", "/.idea/",
];

export const IGNORE_FILES = new Set([".DS_Store", "package-lock.json"]);

// Código: se indexa su estructura (rutas, símbolos, comentarios), no su cuerpo.
export const CODE_EXTENSIONS = new Set([
  ".cs", ".java", ".kt", ".ts", ".tsx", ".js", ".jsx", ".mjs",
  ".json", ".xml", ".csproj", ".sln", ".gradle", ".sql", ".sh",
  ".bat", ".ps1", ".yml", ".yaml", ".html", ".cshtml", ".razor",
  ".css", ".scss", ".properties", ".env", ".dockerfile", ".toml",
]);

/** Extensión en minúsculas (vacía si el fichero no tiene). */
export function extension(path: string): string {
  const nombre = path.split("/").pop() ?? "";
  const punto = nombre.lastIndexOf(".");
  // Un punto inicial no es extensión (".gitignore", ".DS_Store").
  if (punto <= 0) return "";
  return nombre.slice(punto).toLowerCase();
}
