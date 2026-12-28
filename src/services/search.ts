// Servicio de búsqueda: FTS5 en D1 + normalización de la consulta.
// Por qué FTS5 y no un índice a mano: el motor de SQLite hace el
// tokenizado (acentos, mayúsculas), el ranking (bm25) y los fragmentos
// (snippet) — no reinventamos lo que ya viene de serie.
import { d1 } from "../infra/d1";
import { resolveUnit } from "../domain/units";

export interface SearchParams {
  query: string;
  unit?: string;
  /** Módulo ("dwes"…) si la unidad se pasa sin calificar. */
  module?: string;
  kind?: string;
  limit?: number;
}

export interface SearchResult {
  repo: string;
  path: string;
  kind: string;
  title: string | null;
  snippet: string;
  url: string;
}

export type SearchResponse =
  | { ok: true; query: string; scope: Record<string, string>; results: SearchResult[] }
  | { ok: false; error: string };

export const SEARCH_MAX_LIMIT = 20;
const SEARCH_DEFAULT_LIMIT = 10;

// Palabras vacías del español (y alguna inglesa habitual en los apuntes):
// sin quitarlas, "cómo hacer validación" buscaría "como" y "hacer" y
// ensuciaría el ranking con resultados que solo coinciden en muletas.
const PALABRAS_VACIAS = new Set([
  "de", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o",
  "a", "en", "con", "por", "para", "del", "al", "que", "se", "su", "sus",
  "es", "son", "ser", "como", "mas", "cual", "cuales", "este", "esta",
  "esto", "ese", "esa", "eso", "pero", "sin", "sobre", "entre", "cuando",
  "donde", "hay", "son", "muy", "mas", "the", "and", "for", "with", "that",
]);

/**
 * Normaliza la consulta a términos comparables: minúsculas, sin acentos y sin
 * palabras vacías. FTS5 pliega acentos igualmente, pero así la consulta que
 * llega al motor es limpia y no gastamos en tokens inútiles.
 */
export function tokenize(query: string): string[] {
  return query
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !PALABRAS_VACIAS.has(t));
}

export async function search(params: SearchParams): Promise<SearchResponse> {
  const terminos = tokenize(params.query);
  if (terminos.length === 0) {
    return {
      ok: false,
      error:
        "La consulta no contiene términos buscables (solo palabras vacías o muy cortas). " +
        "Escribe el concepto a buscar, por ejemplo: validación de formularios.",
    };
  }

  const limit = Math.min(
    Math.max(1, params.limit ?? SEARCH_DEFAULT_LIMIT),
    SEARCH_MAX_LIMIT,
  );

  // El filtro de unidad se resuelve contra las fuentes descubiertas: una
  // unidad ambigua sin módulo es error explícito (regla C), nunca un
  // "la primera que caiga" que traería material de otro curso.
  let unidad: string | undefined;
  let alcance: string | undefined;
  if (params.unit) {
    const resuelta = await resolveUnit(params.unit, params.module);
    if (!resuelta.ok) return { ok: false, error: resuelta.error };
    unidad = resuelta.unit;
    alcance = resuelta.qualified;
  }

  const hits = await d1.search({
    terminos,
    unidad,
    tipo: params.kind,
    limit,
  });

  return {
    ok: true,
    query: params.query,
    scope: {
      ...(alcance ? { unit: alcance } : {}),
      ...(params.kind ? { kind: params.kind } : {}),
    },
    results: hits.map((h) => ({
      repo: h.repo,
      path: h.path,
      kind: h.tipo,
      title: h.titulo,
      snippet: h.fragmento,
      url: `https://github.com/${h.repo}/blob/HEAD/${h.path}`,
    })),
  };
}
