// Resolución de "unidad" en un mundo multimódulo.
//
// Por qué existe este fichero: con un solo módulo, "UD03" era inequívoca.
// Ahora que conviven DWES, PROG y EDS, "UD03" existe en los tres y servir la
// primera que caiga significaría entregar material de 1º a quien pide 2º (o
// al revés). Regla del profesor (opción C): si la unidad es ambigua y no se
// especifica módulo, error explícito que le pida el calificador; nunca
// adivinar.
//
// Contra qué se comprueba la existencia: contra las fuentes DESCUBIERTAS
// (services/discovery), nunca contra una lista escrita a mano — una unidad
// publicada mañana existe desde el primer momento; una borrada, deja de
// existir.
import { MODULES, type ModuleSpec } from "../sources";
import { listSources } from "../services/discovery";

export type UnidadResuelta =
  | {
      ok: true;
      module: ModuleSpec;
      /** Unidad normalizada, sin prefijo: "UD03". */
      unit: string;
      /** Id de la fuente de apuntes de esa unidad: "dwes-03". */
      sourceId: string;
      /** Unidad calificada reutilizable como parámetro: "dwes-UD03". */
      qualified: string;
    }
  | { ok: false; error: string };

// Acepta "UD03", "03", "dwes-UD03" y "dwes-03" (con cualquier combinación de
// mayúsculas): el agente no debería fallar por mayúsculas. Por eso los regex
// llevan la flag "i" — sin ella, "dwes-ud03" no casaba y se rechazaba.
const RE_CALIFICADA = /^([A-Za-z]+)-(?:UD)?(\d{2})$/i;
const RE_SOLA = /^(?:UD)?(\d{2})$/i;

function moduloPorId(id: string): ModuleSpec | undefined {
  const normalizado = id.trim().toLowerCase();
  return MODULES.find((m) => m.id === normalizado);
}

/**
 * Normaliza y valida una unidad pedida por el agente.
 *
 * @param input "UD03" o "dwes-UD03"
 * @param moduleHint módulo opcional ("dwes") para cuando la unidad viene sin calificar
 */
export async function resolveUnit(
  input: string,
  moduleHint?: string,
): Promise<UnidadResuelta> {
  const texto = input.trim();

  // Unidades realmente publicadas, por módulo: es la verdad contra la que
  // se comprueba todo (no hay lista local que mantener). Se guardan
  // calificadas ("dwes-UD03") y aquí se comparan sin el prefijo, que es
  // como llega la petición del agente.
  const { sources } = await listSources({ kind: "notes" });
  const publicadas = (modulo: ModuleSpec): Set<string> =>
    new Set(
      sources
        .filter((s) => s.id.startsWith(`${modulo.id}-`))
        .map((s) => s.units?.[0])
        .filter((u): u is string => !!u)
        .map((u) => u.replace(`${modulo.id}-`, "")),
    );

  const calificada = RE_CALIFICADA.exec(texto);
  if (calificada) {
    const modulo = moduloPorId(calificada[1]);
    if (!modulo) {
      return {
        ok: false,
        error:
          `No hay ningún módulo "${calificada[1]}". Módulos disponibles: ` +
          `${MODULES.map((m) => m.id).join(", ")}. Usa list_sources para verlos.`,
      };
    }
    return conUnidad(modulo, `UD${calificada[2]}`, publicadas(modulo));
  }

  const sola = RE_SOLA.exec(texto);
  if (!sola) {
    return {
      ok: false,
      error:
        `Formato de unidad no reconocido: "${input}". Usa "UD03" o ` +
        '"dwes-UD03" (módulo-unidad).',
    };
  }
  const unidad = `UD${sola[1]}`;

  // Unidad sin calificar: con módulo explícito no hay ambigüedad.
  if (moduleHint) {
    const modulo = moduloPorId(moduleHint);
    if (!modulo) {
      return {
        ok: false,
        error:
          `No hay ningún módulo "${moduleHint}". Módulos disponibles: ` +
          `${MODULES.map((m) => m.id).join(", ")}.`,
      };
    }
    return conUnidad(modulo, unidad, publicadas(modulo));
  }

  const candidatos = MODULES.filter((m) => publicadas(m).has(unidad));
  if (candidatos.length === 1) return conUnidad(candidatos[0], unidad, publicadas(candidatos[0]));
  if (candidatos.length === 0) {
    return {
      ok: false,
      error: `No hay ninguna unidad "${unidad}". Usa list_sources(kind="notes") para ver las disponibles.`,
    };
  }
  return {
    ok: false,
    error:
      `La unidad "${unidad}" existe en varios módulos (${candidatos
        .map((m) => m.id)
        .join(", ")}). Califica la unidad, por ejemplo ` +
      `"${candidatos[0].id}-${unidad}", o indica el parámetro module.`,
  };
}

function conUnidad(
  modulo: ModuleSpec,
  unidad: string,
  publicadas: Set<string>,
): UnidadResuelta {
  if (!publicadas.has(unidad)) {
    return {
      ok: false,
      error:
        `El módulo "${modulo.id}" no tiene la unidad "${unidad}" publicada. ` +
        'Usa list_sources(kind="notes") para ver las disponibles.',
    };
  }
  const numero = unidad.slice(2);
  return {
    ok: true,
    module: modulo,
    unit: unidad,
    sourceId: `${modulo.id}-${numero}`,
    qualified: `${modulo.id}-${unidad}`,
  };
}
