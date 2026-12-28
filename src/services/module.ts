// Servicio de módulo: resumen de un módulo entero desde su GUÍA (repo -00)
// y de las unidades que existen hoy.
//
// Por qué así: la guía la escribe el profesor (índice, RA y evaluación) y las
// unidades las descubre el servidor — aquí no hay ninguna lista escrita a
// mano. Si él publica una unidad mañana, aparece en `units` sin tocar código.
import { MODULES, type ModuleSpec } from "../sources";
import { resolveUnit } from "../domain/units";
import { listSources } from "./discovery";
import { cargarReadme } from "./unit";
import type { Outcome } from "../domain/readme";

export interface ModuloResumen {
  /** Id del módulo: "dwes". */
  module: string;
  /** Curso al que pertenece: "2DAW". */
  course: string;
  /** Nombre legible derivado del repo ("DesarrolloWebEntornosServidor" → …). */
  name: string;
  /** Guía del módulo, si está publicada (repo -00). */
  guide: { repo: string; url: string } | null;
  /** Unidades publicadas hoy, descubiertas de GitHub (calificadas: "dwes-UD01"). */
  units: string[];
  /** RA y criterios tal como están en la guía. */
  outcomes: Outcome[];
}

export type ModuloResult =
  | { ok: true; modulo: ModuloResumen }
  | { ok: false; error: string };

/**
 * Nombre legible del módulo a partir del nombre de su repo.
 * No lo escribo yo: lo derivo de cómo él nombró el repositorio, así que si
 * mañana lo renombra, cambia solo.
 */
function nombreLegible(modulo: ModuleSpec): string {
  return modulo.repo.replace(/([a-zà-ÿ])([A-Z])/g, "$1 $2");
}

function moduloPorId(id: string): ModuleSpec | undefined {
  return MODULES.find((m) => m.id === id.trim().toLowerCase());
}

/** Error común: módulo desconocido, con la lista para que el agente elija. */
function errorModulo(id: string): string {
  return (
    `No hay ningún módulo "${id}". Módulos disponibles: ` +
    `${MODULES.map((m) => m.id).join(", ")}. Usa list_sources para verlos.`
  );
}

/**
 * Resumen de un módulo: guía (con sus RA), unidades publicadas hoy y curso.
 *
 * @param moduleId "dwes", "prog" o "eds"
 */
export async function getModule(moduleId: string): Promise<ModuloResult> {
  const modulo = moduloPorId(moduleId);
  if (!modulo) return { ok: false, error: errorModulo(moduleId) };

  const { sources } = await listSources();

  // Unidades publicadas: las que el descubrimiento encontró con el patrón
  // de este módulo. Orden numérico estable.
  const units = sources
    .filter((s) => s.kind === "notes" && s.id.startsWith(`${modulo.id}-`))
    .map((s) => s.units?.[0])
    .filter((u): u is string => !!u)
    .sort();

  // Guía: si aún no existe, se devuelve sin ella en vez de fallar — un
  // módulo recién publicado puede tardar en tener guía.
  const guiaId = `${modulo.id}-00`;
  const guia = sources.find((s) => s.id === guiaId);
  let outcomes: Outcome[] = [];
  if (guia) {
    const cargado = await cargarReadme(guiaId);
    if (!cargado.ok) return cargado;
    outcomes = cargado.parsed.outcomes;
  }

  return {
    ok: true,
    modulo: {
      module: modulo.id,
      course: modulo.course,
      name: nombreLegible(modulo),
      guide: guia ? { repo: guia.repo, url: guia.url } : null,
      units,
      outcomes,
    },
  };
}

export type OutcomesResult =
  | { ok: true; scope: { unit?: string; module?: string }; outcomes: Outcome[] }
  | { ok: false; error: string };

/**
 * Resultados de aprendizaje y criterios, tal como los escribe el profesor.
 *
 * - Con `unit`: los de esa unidad (README de la unidad).
 * - Solo con `module`: los del módulo entero (README de la guía).
 *
 * @param params.unit "dwes-UD03" o "UD03" si el módulo es único
 * @param params.module "dwes"… también como hint si la unidad viene sin calificar
 */
export async function getOutcomes(params: {
  unit?: string;
  module?: string;
}): Promise<OutcomesResult> {
  const { unit, module } = params;

  if (!unit && !module) {
    return {
      ok: false,
      error:
        'Indica unit (p.ej. "dwes-UD03") o module (p.ej. "dwes") para saber ' +
        "qué RA y criterios aplican.",
    };
  }

  if (unit) {
    // Se resuelve contra las fuentes descubiertas: unidad ambigua sin módulo
    // → error que pide el calificador (regla C), nunca la primera que caiga.
    const resuelta = await resolveUnit(unit, module);
    if (!resuelta.ok) return { ok: false, error: resuelta.error };

    const cargado = await cargarReadme(resuelta.sourceId);
    if (!cargado.ok) return cargado;
    return {
      ok: true,
      scope: { unit: resuelta.qualified },
      outcomes: cargado.parsed.outcomes,
    };
  }

  // Solo módulo: los RA oficiales del módulo viven en la guía.
  const modulo = moduloPorId(module!);
  if (!modulo) return { ok: false, error: errorModulo(module!) };

  const guiaId = `${modulo.id}-00`;
  const { sources } = await listSources();
  if (!sources.some((s) => s.id === guiaId)) {
    return {
      ok: false,
      error: `El módulo "${modulo.id}" aún no tiene guía publicada. Usa list_sources.`,
    };
  }

  const cargado = await cargarReadme(guiaId);
  if (!cargado.ok) return cargado;
  return { ok: true, scope: { module: modulo.id }, outcomes: cargado.parsed.outcomes };
}
