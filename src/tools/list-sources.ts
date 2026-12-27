import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { ACADEMIC_YEAR, SOURCES, type SourceKind, type Source } from "../sources";

// Filtrado de fuentes. Los filtros son de comodidad para el agente (que no se
// ahogue con 13 entradas), no de seguridad: la lista blanca sigue siendo SOURCES.
export interface ListSourcesParams {
  course?: string;
  kind?: SourceKind;
}

export interface ListSourcesResult {
  academicYear: string;
  sources: Source[];
}

export function listSources(params: ListSourcesParams = {}): ListSourcesResult {
  const sources = SOURCES.filter(
    (source) =>
      (params.course === undefined || source.course === params.course) &&
      (params.kind === undefined || source.kind === params.kind),
  );
  return { academicYear: ACADEMIC_YEAR, sources };
}

export function registerListSources(server: McpServer): void {
  server.registerTool(
    "list_sources",
    {
      // El porqué del texto: el agente debe entender que esto solo LEE una
      // lista cerrada, para que no intente "buscar más allá" ni invente fuentes.
      description:
        "Lista las fuentes docentes disponibles (guía, apuntes por unidad, " +
        "presentaciones y proyectos de referencia) del curso académico vigente. " +
        "Es la única lista de material autorizada; no existe nada fuera de ella. " +
        "Úsala primero: a partir de aquí, elige la fuente con id para " +
        "list_documents, search y read.",
      inputSchema: z.object({
        course: z
          .string()
          .optional()
          .describe('Filtra por curso, por ejemplo "2DAW". Sin este parámetro, todos.'),
        kind: z
          .enum(["guide", "notes", "slides", "project"])
          .optional()
          .describe(
            'Filtra por tipo: "guide" (guía), "notes" (apuntes de una unidad), ' +
              '"slides" (presentaciones) o "project" (proyectos de referencia).',
          ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ course, kind }) => {
      const result = listSources({ course, kind });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    },
  );
}
