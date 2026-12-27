// Acceso a GitHub: metadatos desde la API (una llamada, con cuota) y contenido
// desde raw.githubusercontent.com (sin consumir cuota de API).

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
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      // GitHub exige User-Agent; sin él responde 403.
      "User-Agent": "mcp-daw",
    },
  });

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
