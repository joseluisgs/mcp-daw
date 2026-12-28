import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getOutcomes } from "../services/module";

export function registerListOutcomes(server: McpServer): void {
  server.registerTool(
    "list_outcomes",
    {
      // El porqué: los RA y sus criterios son la vara de medir del profesor y
      // están escritos en sus README. Esta herramienta los devuelve tal cual
      // (literal, sin interpretar) para que el agente evalúe o proponga
      // según SUS criterios y no según los que él se invente.
      description:
        "Resultados de aprendizaje y criterios de evaluación tal como los " +
        "describe el profesor: con unit, los de esa unidad; con module solo, " +
        "los del módulo entero (de la guía). Literal, sin interpretar.",
      inputSchema: z.object({
        unit: z
          .string()
          .optional()
          .describe(
            'Unidad: "dwes-UD03" (calificada) o "UD03" si el módulo es único',
          ),
        module: z
          .string()
          .optional()
          .describe(
            'Módulo ("dwes", "prog", "eds"): solo, para los RA del módulo; ' +
              "o como hint si pasas la unidad sin calificar",
          ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ unit, module }) => {
      const result = await getOutcomes({ unit, module });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
