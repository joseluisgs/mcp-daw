import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getPractice } from "../services/practice";

export function registerGetPractice(server: McpServer): void {
  server.registerTool(
    "get_practice",
    {
      // El porqué: "ponme la práctica 3" costaba tres llamadas
      // (list_documents → search → read) solo para localizar el fichero.
      // Además, un nombre ambiguo devuelve los encajes en vez de servir
      // el primero que caiga (misma regla C que las unidades).
      description:
        "Enunciado directo de una práctica, test o cuestionario de una " +
        "unidad: lo devuelve entero con su URL para citarlo, junto con el " +
        "listado de prácticas de la unidad y las carpetas de soluciones/. " +
        "Úsala cuando el alumno pida una práctica concreta o quiera ver el " +
        "formato real de los tests de clase. Si no pasas practice, lista " +
        "las prácticas disponibles.",
      inputSchema: z.object({
        unit: z
          .string()
          .describe('Unidad: "dwes-UD03" (calificada) o "UD03" solo si el módulo es único'),
        module: z
          .string()
          .optional()
          .describe('Módulo ("dwes", "prog", "eds") si pasas la unidad sin calificar'),
        practice: z
          .string()
          .optional()
          .describe(
            'Práctica: "03", "test", "cuestionario" o un fragmento del nombre. ' +
              "Sin ella, solo lista las disponibles.",
          ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ unit, module, practice }) => {
      const result = await getPractice({ unit, module, practice });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
