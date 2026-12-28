// Adaptador de la caché (nivel 2). La caché nunca es fuente de verdad: si algo
// falla aquí, el servicio baja a GitHub y sigue funcionando.
import { env } from "cloudflare:workers";

// Claves acotadas al corpus — regla de oro: en KV solo se cachea lo que está
// acotado, nunca consultas (eso nos comería la cuota de escrituras).
export const cacheKeys = {
  /** Metadatos del fichero (sha, url): TTL corto para coger cambios pronto. */
  fileInfo: (repo: string, path: string): string => `info:${repo}#${path}`,
  /**
   * Contenido con la huella SHA dentro de la clave: auto-invalidación.
   * Si el fichero cambia, cambia la clave y la vieja caduca sola — no hay
   * código que se olvide de tirar nada.
   */
  raw: (repo: string, path: string, sha: string): string =>
    `raw:${repo}#${path}#${sha}`,
  /** Árbol listo de una fuente para list_documents (TTL corto). */
  tree: (sourceId: string): string => `tree:${sourceId}`,
  /** README de una unidad ya parseado para get_unit (TTL corto). */
  unit: (unidad: string): string => `unit:${unidad}`,
  /**
   * Lista de fuentes autodescubiertas (list_sources). Es el único punto con
   * red del listado: se cachea para no repetir llamadas a la API de GitHub.
   */
  sources: "sources:all",
  /**
   * Freno del auto-reindexado: su presencia significa "ya se lanzó una pasada
   * automática hace poco" (ver services/indexer, autoReindexSiCaducado).
   */
  autoReindex: "reindex:auto",
};

// TTL en segundos (mínimo que admite KV: 60).
export const ttls = {
  fileInfo: 600,
  raw: 60 * 60 * 24 * 30,
  /**
   * Lista de fuentes descubiertas. Corto para que una unidad publicada o
   * borrada tarde como mucho este rato en reflejarse, y para que el coste de
   * la API de GitHub (cuota anónima limitada) siga siendo bajísimo.
   */
  sources: 600,
  /**
   * Freno del auto-reindexado (Y = 5 min): dentro de esta ventana no se lanza
   * otra pasada automática aunque lleguen peticiones nuevas.
   */
  autoReindex: 300,
};

/** Lectura de caché tolerante a fallos: si KV falla, se va a la verdad. */
export async function cacheGetText(key: string): Promise<string | null> {
  try {
    return await env.CACHE.get(key);
  } catch {
    return null;
  }
}

export async function cacheGetJson<T>(key: string): Promise<T | null> {
  try {
    return await env.CACHE.get<T>(key, "json");
  } catch {
    return null;
  }
}

/** Escritura de caché tolerante a fallos: si falla, no pasa nada (es caché). */
export async function cachePutText(
  key: string,
  value: string,
  ttl: number,
): Promise<void> {
  try {
    await env.CACHE.put(key, value, { expirationTtl: ttl });
  } catch {
    // La caché es prescindible; el contenido ya está servido.
  }
}

export async function cachePutJson(
  key: string,
  value: unknown,
  ttl: number,
): Promise<void> {
  try {
    await env.CACHE.put(key, JSON.stringify(value), { expirationTtl: ttl });
  } catch {
    // Idem.
  }
}
