// Servicio de unidad: responde "¿qué se ha dado y qué proyectos tocan?"
// leyendo el README del profesor — nunca una lista codificada por mí.
// Si él cambia los proyectos recomendados, cambia solo, sin tocar código.
import { resolveUnit } from "../domain/units";
// El parser vive en domain (también lo consume el descubrimiento de
// proyectos); se re-exporta aquí por comodidad de los consumidores.
import { parseReadme, type ReadmeParseado } from "../domain/readme";
import { findSource } from "./discovery";
import { cacheGetJson, cachePutJson, cacheKeys, ttls } from "../infra/cache";
import { fetchRawFile, fetchRepoMeta } from "../infra/github";

export { parseReadme };
export type { ReadmeParseado };

export interface Unidad {
  /** Unidad calificada con su módulo: "dwes-UD03". */
  unit: string;
  /** Módulo al que pertenece: "dwes". */
  module: string;
  title: string | null;
  readme: { repo: string; path: string };
  contents: Array<{ path: string; title: string }>;
  projects: Array<{ name: string; url: string }>;
  videos: Array<{ title: string; url: string }>;
  /** Resultados de aprendizaje y criterios, tal como están en tu README. */
  outcomes: Array<{
    code: string;
    text: string;
    criteria: Array<{ letter: string; text: string }>;
  }>;
}

export type UnidadResult = { ok: true; unidad: Unidad } | { ok: false; error: string };

/**
 * README de cualquier fuente (unidad o guía), ya parseado, con caché.
 *
 * Compartido por get_unit, get_module y list_outcomes: los tres leen el
 * mismo README del profesor, así que la descarga y la caché se hacen una
 * sola vez en este punto. La clave es el source_id, que ya lleva el módulo
 * ("dwes-03"), con lo que dos módulos no pueden pisarse.
 */
export type ReadmeCargado =
  | { ok: true; repo: string; parsed: ReadmeParseado }
  | { ok: false; error: string };

export async function cargarReadme(sourceId: string): Promise<ReadmeCargado> {
  const source = await findSource(sourceId);
  if (!source) {
    return {
      ok: false,
      error: `source_id "${sourceId}" no existe. Llama antes a list_sources.`,
    };
  }

  const cacheada = await cacheGetJson<{ repo: string; parsed: ReadmeParseado }>(
    cacheKeys.unit(sourceId),
  );
  if (cacheada) return { ok: true, ...cacheada };

  const meta = await fetchRepoMeta(source.repo);
  const contenido = await fetchRawFile(source.repo, meta.defaultBranch, "README.md");
  if (contenido === null) {
    return { ok: false, error: `El repo ${source.repo} no tiene README.md.` };
  }

  const resultado = { repo: source.repo, parsed: parseReadme(contenido) };
  await cachePutJson(cacheKeys.unit(sourceId), resultado, ttls.fileInfo);
  return { ok: true, ...resultado };
}

export async function getUnit(unit: string, module?: string): Promise<UnidadResult> {
  // "UD03" es ambigua entre módulos: resolveUnit exige el calificador en ese
  // caso (regla C) en vez de servir la primera que caiga. La existencia se
  // comprueba contra las fuentes descubiertas, no contra una lista local.
  const resuelta = await resolveUnit(unit, module);
  if (!resuelta.ok) return { ok: false, error: resuelta.error };
  const { module: modulo, unit: unidad, sourceId, qualified } = resuelta;

  const cargado = await cargarReadme(sourceId);
  if (!cargado.ok) return cargado;
  const { repo, parsed } = cargado;

  const resultado: Unidad = {
    unit: qualified,
    module: modulo.id,
    title: parsed.title,
    readme: { repo, path: "README.md" },
    contents: parsed.contents,
    projects: parsed.projects,
    videos: parsed.videos,
    outcomes: parsed.outcomes,
  };

  return { ok: true, unidad: resultado };
}
