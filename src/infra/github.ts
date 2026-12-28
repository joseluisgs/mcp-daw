// Acceso a GitHub: metadatos desde la API (una llamada, con cuota) y contenido
// desde raw.githubusercontent.com (sin consumir cuota de API).
import { env } from "cloudflare:workers";

export interface FileInfo {
  /** Huella dactilar del contenido: es la clave de la caché de texto. */
  sha: string;
  /** URL para citar (la que da GitHub, con su rama real). */
  htmlUrl: string;
  /** Descarga directa del contenido. */
  downloadUrl: string;
  size: number;
}

// encodePath: cada segmento por separado; sin esto, rutas con espacios o
// acentos (habituales en mis nombres de fichero) devuelven 404.
function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

/**
 * Metadatos de un fichero. Devuelve `null` si no existe (404) o si la ruta es
 * un directorio. Lanza con mensaje claro si GitHub rechaza la petición
 * (rate limit incluido), para que el agente vea el motivo y no lo reinvente.
 */
export async function getFileInfo(
  repo: string,
  path: string,
): Promise<FileInfo | null> {
  const url = `https://api.github.com/repos/${repo}/contents/${encodePath(path)}`;
  const res = await fetch(url, { headers: apiHeaders() });

  if (res.status === 404) return null;
  if (res.status === 403 || res.status === 429) {
    throw new Error(
      "GitHub ha limitado las peticiones (rate limit). Inténtalo de nuevo en unos minutos.",
    );
  }
  if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`);

  const data = (await res.json()) as {
    type?: string;
    sha?: string;
    html_url?: string;
    download_url?: string | null;
    size?: number;
  };

  if (data.type !== "file" || !data.sha || !data.download_url) return null;

  return {
    sha: data.sha,
    htmlUrl: data.html_url ?? `https://github.com/${repo}/blob/HEAD/${path}`,
    downloadUrl: data.download_url,
    size: data.size ?? 0,
  };
}

/** Descarga el contenido original (fuera de la API, sin cuota). */
export async function fetchRaw(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`raw.githubusercontent.com: HTTP ${res.status}`);
  return res.text();
}

// --- helpers del indexador -------------------------------------------------

/**
 * Cabeceras de la API de GitHub.
 *
 * Si hay token (GITHUB_TOKEN), se envía: 5.000 llamadas/h en vez de 60, que
 * es lo que cuesta un reindexado completo. Sin él, la petición sale anónima y
 * el servidor se comporta exactamente igual que antes — por eso es opcional.
 */
export function apiHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    // GitHub exige User-Agent; sin él responde 403.
    "User-Agent": "mcp-daw",
  };
  const token = env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export interface RepoMeta {
  defaultBranch: string;
}

/** Metadatos del repo: de aquí sale la rama por defecto (main, master…). */
export async function fetchRepoMeta(repo: string): Promise<RepoMeta> {
  const res = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: apiHeaders(),
  });
  if (res.status === 403 || res.status === 429) {
    throw new Error(
      "GitHub ha limitado las peticiones (rate limit). Inténtalo de nuevo en unos minutos.",
    );
  }
  if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`);
  const data = (await res.json()) as { default_branch?: string };
  return { defaultBranch: data.default_branch ?? "main" };
}

export interface TreeBlob {
  path: string;
  sha: string;
}

/**
 * Árbol completo del repo (una llamada). Es el que permite el reindexado
 * incremental: al comparar estos SHA con los guardados solo se descarga lo
 * que cambió. Si GitHub trunca el árbol (repos muy grandes) se indica en el
 * resultado para no dar por bueno un diff incompleto.
 */
export async function fetchTreeBlobs(
  repo: string,
  branch: string,
): Promise<{ blobs: TreeBlob[]; truncado: boolean }> {
  const res = await fetch(
    `https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    { headers: apiHeaders() },
  );
  if (res.status === 403 || res.status === 429) {
    throw new Error(
      "GitHub ha limitado las peticiones (rate limit). Inténtalo de nuevo en unos minutos.",
    );
  }
  if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`);

  const data = (await res.json()) as {
    tree?: Array<{ path?: string; sha?: string; type?: string }>;
    truncated?: boolean;
  };
  const blobs = (data.tree ?? [])
    .filter((t) => t.type === "blob" && t.path && t.sha)
    .map((t) => ({ path: t.path as string, sha: t.sha as string }));
  return { blobs, truncado: data.truncated === true };
}

/** Contenido de un fichero desde la rama (fuera de la API, sin cuota). */
export async function fetchRawFile(
  repo: string,
  branch: string,
  path: string,
): Promise<string | null> {
  const ruta = path.split("/").map(encodeURIComponent).join("/");
  const res = await fetch(
    `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(branch)}/${ruta}`,
  );
  if (res.status === 404) return null; // borrado entre medias: no es un error
  if (!res.ok) throw new Error(`raw.githubusercontent.com: HTTP ${res.status}`);
  return res.text();
}
