// Extractor de código: NO se tokeniza el cuerpo de las líneas (ruido: `var`,
// `public`, `new`…). Se indexa lo que un alumno busca de verdad:
//   - los comentarios (sí son prosa y suelen explicar el porqué),
//   - los símbolos (clases, métodos: `PedidoRepository`, `ValidarPedidoAsync`),
//   - los términos de la ruta (`soluciones/03-patrones/Strategy.cs`).
// El código literal llega con `read`.
import type { Trozo } from "./markdown";

const SIMBOLOS_DECLARACION =
  /\b(?:class|interface|record|enum|struct|trait|object|type)\s+([A-Za-z_]\w*)/g;

const SIMBOLOS_METODO =
  /\b(?:public|private|protected|internal|static|async|virtual|override|abstract|sealed|partial|export|function|fun|def|fn)\b[^;={}()]*?\s([A-Za-z_]\w*)\s*\(/g;

const COMENTARIO_LINEA = /^\s*(?:\/\/|#|\*)\s?(.*)$/;

export function extractCode(contenido: string, path: string): Trozo[] {
  const comentarios: string[] = [];
  const simbolos = new Set<string>();

  let enBloque = false;
  for (const linea of contenido.split("\n")) {
    // Comentarios de bloque /* … */: se acumulan línea a línea.
    if (enBloque) {
      const fin = linea.indexOf("*/");
      comentarios.push(linea.slice(0, fin === -1 ? undefined : fin));
      if (fin !== -1) enBloque = false;
      continue;
    }
    const inicio = linea.indexOf("/*");
    if (inicio !== -1 && linea.indexOf("*/", inicio) === -1) {
      enBloque = true;
      comentarios.push(linea.slice(inicio + 2));
      continue;
    }

    const simple = COMENTARIO_LINEA.exec(linea);
    if (simple?.[1]) comentarios.push(simple[1]);

    for (const m of linea.matchAll(SIMBOLOS_DECLARACION)) simbolos.add(m[1]);
    for (const m of linea.matchAll(SIMBOLOS_METODO)) simbolos.add(m[1]);
  }

  // Ruta: `soluciones/03-patrones/Strategy.cs` → soluciones patrones strategy.
  // En minúsculas: FTS5 pliega mayúsculas, así que así casa con cualquier
  // variante que escriba el alumno en la consulta.
  const ruta = path
    .replace(/\.[^.]+$/, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((t) => t.toLowerCase());

  const texto = [
    `fichero: ${ruta.join(" ")}`,
    simbolos.size ? `simbolos: ${[...simbolos].join(" ")}` : "",
    comentarios.join(" ").replace(/\s+/g, " ").trim(),
  ]
    .filter(Boolean)
    .join("\n");

  return [{ titulo: path.split("/").pop() ?? path, texto }];
}
