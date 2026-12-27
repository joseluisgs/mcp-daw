// Servicio de lectura: cache-aside puro (ver arquitectura §4.3).
// Orden: caché de metadatos → caché de contenido por SHA → GitHub.
import { SOURCES } from "../sources";
import {
  cacheGetJson,
  cacheGetText,
  cacheKeys,
  cachePutJson,
  cachePutText,
  ttls,
} from "../infra/cache";
import { fetchRaw, getFileInfo, type FileInfo } from "../infra/github";

// Límites por seguridad: el Worker tiene CPU acotado y el agente no necesita
// un transparencia entera de golpe — que pida el siguiente trozo con offset.
export const READ_MAX_LIMIT = 2000;
export const READ_DEFAULT_LIMIT = 400;

// Extensiones binarias: se rechazan antes de tocar la red. El PDF de
// presentaciones tiene su gemelo en Slidev, que sí es texto y sí se indexa.
const BINARY_EXTENSIONS = [
  ".pdf", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico",
  ".zip", ".rar", ".7z", ".gz", ".exe", ".dll", ".jar", ".class",
  ".mp3", ".mp4", ".avi", ".woff", ".woff2", ".ttf", ".eot",
];

export interface ReadParams {
  sourceId: string;
  path: string;
  offset?: number;
  limit?: number;
}

export type ReadResult =
  | {
      ok: true;
      source: string;
      repo: string;
      path: string;
      url: string;
      sha: string;
      offset: number;
      limit: number;
      totalLines: number;
      truncated: boolean;
      nextOffset: number | null;
      content: string;
    }
  | { ok: false; error: string };

function isBinary(path: string): boolean {
  const lower = path.toLowerCase();
  return BINARY_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export async function readFile(params: ReadParams): Promise<ReadResult> {
  const source = SOURCES.find((s) => s.id === params.sourceId);
  if (!source) {
    return {
      ok: false,
      error:
        `source_id "${params.sourceId}" no existe. ` +
        "Llama antes a list_sources y usa uno de sus ids.",
    };
  }

  // Rutas relativas y dentro del repo: nada de "..", nada absolutas.
  const path = params.path.trim().replace(/^\/+/, "");
  if (!path || path.split("/").includes("..")) {
    return { ok: false, error: `Ruta inválida: "${params.path}"` };
  }
  if (isBinary(path)) {
    return {
      ok: false,
      error:
        `"${path}" es un fichero binario y no se puede leer como texto. ` +
        "Usa list_documents para ver qué contiene la fuente.",
    };
  }

  // 1) Metadatos del fichero: cache-aside con TTL corto.
  const infoKey = cacheKeys.fileInfo(source.repo, path);
  let info = await cacheGetJson<FileInfo>(infoKey);
  if (!info) {
    const fetched = await getFileInfo(source.repo, path);
    if (!fetched) {
      return {
        ok: false,
        error: `"${path}" no existe en ${source.repo}. Usa list_documents para ver las rutas reales.`,
      };
    }
    info = fetched;
    await cachePutJson(infoKey, info, ttls.fileInfo);
  }

  // 2) Contenido: cache-aside con clave por SHA → se auto-invalida solo.
  const rawKey = cacheKeys.raw(source.repo, path, info.sha);
  let content = await cacheGetText(rawKey);
  if (content === null) {
    content = await fetchRaw(info.downloadUrl);
    await cachePutText(rawKey, content, ttls.raw);
  }

  // 3) Recorte por líneas (offset/limit) con metadatos de citación.
  const lines = content.split("\n");
  const offset = Math.max(0, Math.floor(params.offset ?? 0));
  const limit = Math.min(
    Math.max(1, Math.floor(params.limit ?? READ_DEFAULT_LIMIT)),
    READ_MAX_LIMIT,
  );
  const slice = lines.slice(offset, offset + limit);
  const truncated = offset + slice.length < lines.length;

  return {
    ok: true,
    source: source.id,
    repo: source.repo,
    path,
    url: info.htmlUrl,
    sha: info.sha,
    offset,
    limit,
    totalLines: lines.length,
    truncated,
    nextOffset: truncated ? offset + slice.length : null,
    content: slice.join("\n"),
  };
}
