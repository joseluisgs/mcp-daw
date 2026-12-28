// Configuración de fuentes docentes: aquí solo se LEE la configuración.
//
// Por qué un JSON y no constantes en TypeScript: la lista de módulos y cursos
// es cosa del profesor y puede cambiar (un módulo nuevo, otro curso, otro año
// sin transparencias) sin que haya que tocar código ni recompilar nada: se
// cambia fuentes.json y se despliega. Nada más.
//
// Por qué aquí no hay unidades, proyectos ni títulos: eso no se configura, se
// DESCUBRE. El único filtro de seguridad que sale de este fichero es el
// patrón de nombre de repos (<owner>/<repo>-##-AAAA-AAAA): lo que no lo
// cumpla, no existe para el servidor. Ver services/discovery.ts.
import * as z from "zod/v4";
import config from "../fuentes.json";

// Validación al arrancar: si el JSON está mal (una coma, un campo ausente),
// el worker no arranca con un error claro en lugar de fallar en silencio más
// adelante cuando alguien pida una fuente.
const EsquemaModulo = z
  .object({
    code: z
      .string()
      .regex(/^[A-Z][A-Z0-9]*$/, "code en mayúsculas, p.ej. DWES"),
    course: z.string().min(1, "course no puede estar vacío"),
    repo: z
      .string()
      .regex(/^[A-Za-z0-9._-]+$/, "repo: solo el nombre, sin owner"),
  })
  .transform((m) => ({ ...m, id: m.code.toLowerCase() }));

const EsquemaFuentes = z.object({
  owner: z.string().min(1),
  year: z.string().regex(/^\d{4}-\d{4}$/, "year en formato AAAA-AAAA, p.ej. 2026-2027"),
  // Repo de presentaciones (sin owner). Opcional a propósito: algún año puede
  // no haber transparencias, y entonces simplemente no se lista esa fuente.
  slides: z.string().min(1).optional(),
  modules: z
    .array(EsquemaModulo)
    .min(1, "Debe haber al menos un módulo en fuentes.json"),
});

const parseado = EsquemaFuentes.safeParse(config);
if (!parseado.success) {
  throw new Error(
    `fuentes.json no es válido: ${parseado.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ")}`,
  );
}

export const CONFIG = parseado.data;

/** Módulo leído de fuentes.json. `id` es el code en minúsculas ("dwes"). */
export type ModuleSpec = (typeof CONFIG.modules)[number];

// Derivados de la configuración (no se escriben a mano: salen del JSON).
export const OWNER = CONFIG.owner;
export const ACADEMIC_YEAR = CONFIG.year;
/** Repo completo de las transparencias, o null si este año no las hay. */
export const SLIDES_REPO = CONFIG.slides ? `${OWNER}/${CONFIG.slides}` : null;
export const MODULES = CONFIG.modules;

// tipos -------------------------------------------------------------------

export type SourceKind = "guide" | "notes" | "slides" | "project";

export interface Source {
  /** Identificador estable, usado por las demás herramientas como parámetro. */
  id: string;
  kind: SourceKind;
  course: string;
  /** Nombre legible para el agente. */
  name: string;
  /** Repositorio completo "owner/repo". */
  repo: string;
  /** Subcarpeta dentro del repo (solo presentaciones). */
  path?: string;
  /**
   * Unidades a las que pertenece el material, CALIFICADAS con el módulo
   * ("dwes-UD01", lista separada por comas cuando hay varias). Es el mismo
   * formato que se acepta como parámetro en search/get_unit: guardar y
   * pedir lo mismo es lo que impide que la UD03 de un módulo se confunda
   * con la de otro. Un repo puede servir a varias unidades: un proyecto
   * puede ser el de la UD02 y a la vez contener el cliente de la UD04.
   */
  units?: string[];
  url: string;
}

// helpers de patrón (el filtro de seguridad) ------------------------------

/**
 * Patrón de nombre de repos de un módulo (guía y unidades):
 *   <owner>/<repo>-##-AAAA-AAAA   (## = 00 guía, 01..NN unidades)
 *
 * El año va literal (el vigente de fuentes.json) y no como comodín: sin esto,
 * un repo del curso pasado casaría y se prometería material de este año que
 * todavía no existe. Solo se expone lo del curso vigente.
 */
export function udRepoPattern(module: ModuleSpec): RegExp {
  return new RegExp(`^${OWNER}/${module.repo}-(\\d{2})-${ACADEMIC_YEAR}$`);
}

/** Repo completo ("owner/repo") de la guía o de una unidad de un módulo. */
export function moduleRepo(module: ModuleSpec, unitNumber: string): string {
  return `${OWNER}/${module.repo}-${unitNumber}-${ACADEMIC_YEAR}`;
}

/** Módulo al que pertenece un repo, según su patrón de nombre. */
export function moduleForRepo(repo: string): ModuleSpec | undefined {
  return MODULES.find((m) => udRepoPattern(m).test(repo));
}

/** URL web de cualquier repo. */
export function ghUrl(repo: string): string {
  return `https://github.com/${repo}`;
}
