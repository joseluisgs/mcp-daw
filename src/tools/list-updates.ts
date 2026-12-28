import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { listUpdates, UPDATES_MAX_DAYS } from "../services/updates";

export function registerListUpdates(server: McpServer): void {
  server.registerTool(
    "list_updates",
    {
      // El porqué: el profesor publica material sobre la marcha; el agente
      // debe poder avisar de que hay cosas nuevas desde la última clase.
      description:
        "Lista el material añadido, modificado o borrado desde hace N días. " +
        "Úsala cuando pregunten por novedades o al empezar una clase nueva " +
        "para saber si ha cambiado algo desde la última vez.",
      inputSchema: z.object({
        days: z
          .number()
          .int()
          .min(1)
          .max(UPDATES_MAX_DAYS)
          .optional()
          .describe("Días hacia atrás (7 por defecto)"),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ days }) => {
      const result = await listUpdates(days);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
