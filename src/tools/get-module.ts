import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getModule } from "../services/module";

export function registerGetModule(server: McpServer): void {
  server.registerTool(
    "get_module",
    {
      // El porqué: el agente pregunta "¿qué se da en este módulo?" antes de
      // trabajar. La guía la escribe el profesor (RA y evaluación) y las
      // unidades las descubre el servidor, así que aquí no hay nada que
      // mantener a mano.
      description:
        "Resumen de un módulo completo: curso, guía (índice y evaluación), " +
        "unidades publicadas hasta la fecha y resultados de aprendizaje con " +
        "sus criterios. Úsala cuando el trabajos abarque el módulo entero o " +
        "para saber qué unidades existen hoy.",
      inputSchema: z.object({
        module: z
          .string()
          .describe('Módulo: "dwes", "prog" o "eds" (los mismos que list_sources)'),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ module }) => {
      const result = await getModule(module);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
