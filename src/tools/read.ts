import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { readFile, READ_MAX_LIMIT } from "../services/read";

export function registerRead(server: McpServer): void {
  server.registerTool(
    "read",
    {
      // El porqué del texto: el agente debe entender que esto devuelve el
      // material LITERAL del profesor para citarlo, no para resumirlo a su aire.
      description:
        "Lee el contenido literal de un fichero de una fuente (apunte, " +
        "presentación o código) y devuelve el texto original con su repo, " +
        "ruta y URL para citarlo. Úsala tras search, cuando hayas localizado " +
        "el fichero concreto. En ficheros grandes, pasa offset y limit " +
        "(en líneas) para leer por trozos: si truncated es true, llama otra " +
        "vez con nextOffset.",
      inputSchema: z.object({
        source_id: z
          .string()
          .describe("Id de la fuente, tal como lo devuelve list_sources"),
        path: z
          .string()
          .describe(
            "Ruta del fichero dentro del repo, tal como la devuelve search o list_documents",
          ),
        offset: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe("Primera línea a devolver (0 por defecto)"),
        limit: z
          .number()
          .int()
          .min(1)
          .max(READ_MAX_LIMIT)
          .optional()
          .describe(`Máximo de líneas a devolver (400 por defecto)`),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ source_id, path, offset, limit }) => {
      const result = await readFile({ sourceId: source_id, path, offset, limit });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
