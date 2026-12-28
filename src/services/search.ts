// Servicio de búsqueda: FTS5 en D1 + normalización de la consulta.
// Por qué FTS5 y no un índice a mano: el motor de SQLite hace el
// tokenizado (acentos, mayúsculas), el ranking (bm25) y los fragmentos
// (snippet) — no reinventamos lo que ya viene de serie.
import { d1 } from "../infra/d1";
import { resolveUnit } from "../domain/units";
import { listSources } from "./discovery";
import type { Source } from "../sources";

export interface SearchParams {
  query: string;
  unit?: string;
  /** Módulo ("dwes"…) si la unidad se pasa sin calificar. */
  module?: string;
  kind?: string;
  limit?: number;
}

export interface SearchResult {
  /**
   * Id de la fuente (lo que pide `read`): sin esto, el agente tendría que
   * cruzar repo → id con list_sources a mano, que es el fallo más probable.
   * Omitido si el repo ya no corresponde a ninguna fuente descubierta.
   */
  source_id?: string;
  repo: string;
  path: string;
  kind: string;
  title: string | null;
  snippet: string;
  url: string;
}

export type SearchResponse =
  | {
      ok: true;
      query: string;
      scope: Record<string, string>;
      results: SearchResult[];
      /** Solo si el índice está vacío: evita el "no hay material" falso. */
      warning?: string;
    }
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
  // "la primera que caiga" que traería material de otro curso. El índice
  // guarda la unidad calificada ("dwes-UD03"), así que se filtra con el
  // mismo string que pidió el agente: un solo formato de extremo a extremo.
  let unidad: string | undefined;
  let alcance: string | undefined;
  if (params.unit) {
    const resuelta = await resolveUnit(params.unit, params.module);
    if (!resuelta.ok) return { ok: false, error: resuelta.error };
    unidad = resuelta.qualified;
    alcance = resuelta.qualified;
  }

  const hits = await d1.search({
    terminos,
    unidad,
    tipo: params.kind,
    limit,
  });

  // Aviso de índice vacío: sin el primer reindexado, "0 resultados" haría
  // que el agente dijera "no hay material", que es falso — read y
  // list_documents siguen leyendo en directo desde GitHub.
  let warning: string | undefined;
  if (hits.length === 0 && (await d1.indiceVacio())) {
    warning =
      "El índice de búsqueda todavía no se ha construido: esto NO significa " +
      "que no haya material. Usa list_documents y read, que leen en directo " +
      "desde GitHub.";
  }

  // repo → fuentes descubiertas. Puede haber más de una con el mismo repo
  // (las transparencias de todos los módulos viven en el mismo repo de
  // Slidev), así que se guardan todas y se desambigua por carpeta.
  const { sources } = await listSources();
  const porRepo = new Map<string, Source[]>();
  for (const s of sources) {
    const lista = porRepo.get(s.repo);
    if (lista) lista.push(s);
    else porRepo.set(s.repo, [s]);
  }
  const sourceIdDe = (repo: string, path: string): string | undefined => {
    const candidatas = porRepo.get(repo);
    if (!candidatas || candidatas.length === 0) return undefined;
    if (candidatas.length === 1) return candidatas[0].id;
    return candidatas.find((s) => s.path && path.startsWith(`${s.path}/`))?.id;
  };

  return {
    ok: true,
    query: params.query,
    scope: {
      ...(alcance ? { unit: alcance } : {}),
      ...(params.kind ? { kind: params.kind } : {}),
    },
    ...(warning ? { warning } : {}),
    results: hits.map((h) => {
      const sourceId = sourceIdDe(h.repo, h.path);
      return {
        ...(sourceId ? { source_id: sourceId } : {}),
        repo: h.repo,
        path: h.path,
        kind: h.tipo,
        title: h.titulo,
        snippet: h.fragmento,
        url: `https://github.com/${h.repo}/blob/HEAD/${h.path}`,
      };
    }),
  };
}
