// Extractor de presentaciones Slidev: convierte diapositivas en prosa
// indexable. Importante: NO se edita el original (eso lo hace `read`); aquí
// solo se limpia el maquillaje de markup para que `search` no devuelva
// etiquetas Vue/HTML en los fragmentos.
import { quitarFrontmatter, type Trozo } from "./markdown";

export function extractSlidev(contenido: string): {
  titulo: string | null;
  trozos: Trozo[];
} {
  const sinFrontmatter = quitarFrontmatter(contenido);
  const diapositivas = sinFrontmatter.split(/^\s*---\s*$/m);

  const trozos: Trozo[] = [];
  for (const cruda of diapositivas) {
    const texto = limpiarDiapositiva(cruda);
    if (texto.trim()) trozos.push({ titulo: null, texto });
  }

  const titulo = trozos[0]?.texto.split("\n")[0] ?? null;
  return { titulo, trozos };
}

function limpiarDiapositiva(texto: string): string {
  // Los atributos `title="…"` y `desc="…"` de los componentes Vue suelen ser
  // el concepto de la diapositiva: se conservan como texto.
  const atributos = [...texto.matchAll(/(?:title|desc)="([^"]+)"/g)]
    .map((m) => m[1])
    .join(". ");

  const sinAtributos = texto.replace(/(?:title|desc)="[^"]*"/g, " ");
  // Quitar etiquetas HTML/Vue y flechas de diagramas mermaid de una sola línea.
  const sinEtiquetas = sinAtributos.replace(/<[^>]+>/g, " ");
  // Imágenes y enlaces: queda el texto (lo que se lee en pantalla).
  const sinMarkdown = sinEtiquetas
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

  const lineas = sinMarkdown
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  return [atributos, ...lineas].filter(Boolean).join("\n");
}
