// Servicio de prácticas: devuelve el enunciado de una práctica (o test o
// cuestionario) de una unidad de UNA llamada.
//
// El porqué: "ponme la práctica 3" era la cadena más larga que gastaba el
// agente (list_documents → search → read) solo para localizar un fichero.
// Aquí se resuelve de golpe y, si el nombre es ambiguo, se devuelven los
// encajes en vez de elegir uno a ciegas.
import { resolveUnit } from "../domain/units";
import { carpetasSolucion, normalizarTexto } from "../domain/paths";
import { listDocuments } from "./tree";
import { readFile } from "./read";

export interface PracticeParams {
  /** Unidad calificada ("dwes-UD03") o sin calificar si el módulo es único. */
  unit: string;
  /** Módulo como hint si la unidad viene sin calificar. */
  module?: string;
  /** "03", "test", "cuestionario", "funkos"… Sin ella, solo se lista. */
  practice?: string;
}

export interface PracticeFicha {
  path: string;
  /** Primer encabezado `#` del enunciado, si lo tiene. */
  title: string | null;
  url: string;
  totalLines: number;
  truncated: boolean;
  nextOffset: number | null;
  content: string;
}

export type PracticeResult =
  | {
      ok: true;
      unit: string;
      source_id: string;
      repo: string;
      /** Todas las prácticas publicadas de la unidad (rutas reales). */
      available: string[];
      /** El enunciado; null si solo se pidió el listado o fue ambiguo. */
      practice: PracticeFicha | null;
      /** Rutas que encajaban cuando el nombre era ambiguo. */
      matches: string[];
      /** Carpetas de soluciones/ de la unidad (para "¿y la solución?"). */
      solutions: string[];
    }
  | { ok: false; error: string };

/** "03-Práctica.MD" → "03-practica": sin acentos, sin extensión, en minúsculas. */
function normalizar(texto: string): string {
  return normalizarTexto(texto).replace(/\.(md|txt)$/i, "");
}

/**
 * ¿Encaja la búsqueda con esta práctica? Tres formas, en orden: igualdad
 * exacta con el nombre, número ("3" → "03-…") y, por último, fragmento
 * ("funkos"). El número es el caso de uso real: "la práctica 3".
 */
function coincide(busqueda: string, path: string): boolean {
  const buscado = normalizar(busqueda);
  const nombre = normalizar(path.split("/").pop() ?? "");
  if (!buscado) return false;
  if (nombre === buscado || normalizar(path) === buscado) return true;

  const numero = /^(\d{1,2})$/.exec(buscado);
  if (numero) return nombre.startsWith(`${numero[1].padStart(2, "0")}-`);

  return nombre.includes(buscado);
}

export async function getPractice(params: PracticeParams): Promise<PracticeResult> {
  // Misma regla C que el resto: unidad ambigua sin módulo → error que pide
  // el calificador, nunca la primera que caiga.
  const resuelta = await resolveUnit(params.unit, params.module);
  if (!resuelta.ok) return { ok: false, error: resuelta.error };

  const arbol = await listDocuments(resuelta.sourceId);
  if (!arbol.ok) return arbol;

  const practicas = arbol.tree
    .filter((i) => i.type === "file" && i.path.startsWith("practicas/"))
    .map((i) => i.path)
    .sort();

  if (practicas.length === 0) {
    return {
      ok: false,
      error:
        `La unidad ${resuelta.qualified} no tiene prácticas publicadas en practicas/. ` +
        `Usa list_documents con source_id "${resuelta.sourceId}" para ver qué contiene.`,
    };
  }

  const base = {
    unit: resuelta.qualified,
    source_id: resuelta.sourceId,
    repo: arbol.source.repo,
    available: practicas,
    solutions: carpetasSolucion(arbol.tree),
  };

  const busqueda = params.practice?.trim();
  if (!busqueda) {
    return { ok: true, ...base, practice: null, matches: [] };
  }

  const encajes = practicas.filter((p) => coincide(busqueda, p));
  if (encajes.length === 0) {
    return {
      ok: false,
      error:
        `No hay ninguna práctica que encaje con "${busqueda}" en ${resuelta.qualified}. ` +
        `Prácticas disponibles: ${practicas.join(", ")}`,
    };
  }
  if (encajes.length > 1) {
    return { ok: true, ...base, practice: null, matches: encajes };
  }

  // El enunciado entero con su URL de cita: es lo que el agente necesita
  // para leerlo él y para citarlo en la respuesta.
  const leido = await readFile({ sourceId: resuelta.sourceId, path: encajes[0] });
  if (!leido.ok) return leido;

  const title = /^#\s+(.+)$/m.exec(leido.content)?.[1]?.trim() ?? null;
  return {
    ok: true,
    ...base,
    practice: {
      path: leido.path,
      title,
      url: leido.url,
      totalLines: leido.totalLines,
      truncated: leido.truncated,
      nextOffset: leido.nextOffset,
      content: leido.content,
    },
    matches: [],
  };
}
