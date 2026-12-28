import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { search, SEARCH_MAX_LIMIT } from "../services/search";

export function registerSearch(server: McpServer): void {
  server.registerTool(
    "search",
    {
      // El porqué: es la herramienta "¿cómo se hizo en clase esto?". El
      // filtro unit se aplica EN EL SERVIDOR, así que el agente no puede
      // traer material de una unidad superior aunque lo pida mal.
      description:
        "Busca dentro del material de clase (apuntes, presentaciones, " +
        "documentación y código de los proyectos) y devuelve los fragmentos " +
        "encontrados con su source_id, repo, ruta y URL. Úsala para localizar " +
        "DÓNDE está explicado o implementado algo antes de proponer código. " +
        "Acota con unit a la unidad que se está dando; después, pasa el " +
        "source_id de cada resultado tal cual a read. Si el índice aún no se " +
        "ha construido, el resultado avisa en vez de devolver cero a cero.",
      inputSchema: z.object({
        query: z
          .string()
          .describe("Concepto a buscar, por ejemplo: validación de formularios"),
        unit: z
          .string()
          .optional()
          .describe(
            'Acota a una unidad: "dwes-UD03" (calificada) o "UD03" si el módulo es único. ' +
              "Si es ambigua, el servidor te pedirá el calificador",
          ),
        module: z
          .string()
          .optional()
          .describe('Módulo ("dwes", "prog", "eds") si pasas la unidad sin calificar'),
        kind: z
          .enum(["guide", "notes", "slides", "project"])
          .optional()
          .describe("Acota al tipo de fuente"),
        limit: z
          .number()
          .int()
          .min(1)
          .max(SEARCH_MAX_LIMIT)
          .optional()
          .describe("Máximo de resultados (10 por defecto)"),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ query, unit, module, kind, limit }) => {
      const result = await search({ query, unit, module, kind, limit });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
