// Servicio de evaluación: el kit para evaluar el proyecto de un alumno
// contra los criterios LITERALES del profesor, de UNA llamada.
//
// El porqué: "evalúa mi proyecto" costaba list_outcomes → get_unit →
// list_documents → search → read (seis o más). Aquí salen juntos lo que se
// evalúa (RA y CCEE), qué se entrega (prácticas) y con qué comparar
// (soluciones, apuntes y proyectos de clase).
//
// Límite honesto y a propósito: el servidor no ve el código del alumno —
// es sin estado y solo lee material público. El kit trae el criterio; el
// agente es quien lee el código local y emite el veredicto.
import { resolveUnit } from "../domain/units";
import { carpetasSolucion } from "../domain/paths";
import { listDocuments } from "./tree";
import { cargarReadme } from "./unit";
import type { Outcome } from "../domain/readme";

export interface AssessmentParams {
  /** Unidad calificada ("dwes-UD03") o sin calificar si el módulo es único. */
  unit: string;
  /** Módulo como hint si la unidad viene sin calificar. */
  module?: string;
}

export type AssessmentResult =
  | {
      ok: true;
      unit: { unit: string; module: string; title: string | null; repo: string };
      /** RA y CCEE tal como los escribe el profesor: sin interpretar. */
      outcomes: Outcome[];
      /** Qué se entrega: las prácticas publicadas de la unidad. */
      deliverables: { practices: string[] };
      /** Con qué comparar el trabajo del alumno. */
      reference: {
        solutions: string[];
        contents: Array<{ path: string; title: string }>;
        projects: Array<{ name: string; url: string }>;
      };
    }
  | { ok: false; error: string };

export async function getAssessment(
  params: AssessmentParams,
): Promise<AssessmentResult> {
  // Misma regla C que el resto: unidad ambigua sin módulo → error que pide
  // el calificador, nunca la primera que caiga.
  const resuelta = await resolveUnit(params.unit, params.module);
  if (!resuelta.ok) return { ok: false, error: resuelta.error };

  // README de la unidad: RA/CCEE, apuntes y proyectos, tal como están.
  const cargado = await cargarReadme(resuelta.sourceId);
  if (!cargado.ok) return cargado;

  // Árbol: de ahí salen las prácticas (entregables) y las soluciones
  // (referencia). Si la unidad no está indexada aún, list_documents ya se
  // apoya en el árbol vivo de GitHub.
  const arbol = await listDocuments(resuelta.sourceId);
  if (!arbol.ok) return arbol;

  const practices = arbol.tree
    .filter((i) => i.type === "file" && i.path.startsWith("practicas/"))
    .map((i) => i.path)
    .sort();

  return {
    ok: true,
    unit: {
      unit: resuelta.qualified,
      module: resuelta.module.id,
      title: cargado.parsed.title,
      repo: cargado.repo,
    },
    outcomes: cargado.parsed.outcomes,
    deliverables: { practices },
    reference: {
      solutions: carpetasSolucion(arbol.tree),
      contents: cargado.parsed.contents,
      projects: cargado.parsed.projects,
    },
  };
}
