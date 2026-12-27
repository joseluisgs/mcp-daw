import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getUnit } from "../services/unit";

export function registerGetUnit(server: McpServer): void {
  server.registerTool(
    "get_unit",
    {
      // El porqué: los proyectos recomendados los decide el profesor en el
      // README de cada unidad. Esta herramienta los extrae de ahí tal cual,
      // así que si él los cambia, cambia el comportamiento sin tocar código.
      description:
        "Resumen de una unidad a partir del README del profesor: título, " +
        "contenidos, PROYECTOS RECOMENDADOS y vídeos. Úsala al empezar a " +
        "trabajar con una unidad: de ahí sale qué proyectos tocan y qué " +
        "ficheros tiene. No propón proyectos que no aparezcan aquí.",
      inputSchema: z.object({
        unit: z
          .string()
          .describe('Unidad, por ejemplo "UD03" (también acepta "ud03")'),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ unit }) => {
      const result = await getUnit(unit);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
