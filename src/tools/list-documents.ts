import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { listDocuments } from "../services/tree";

export function registerListDocuments(server: McpServer): void {
  server.registerTool(
    "list_documents",
    {
      // El porqué: el fallo número uno de los agentes es leer rutas
      // inventadas. Esta herramienta da las rutas REALES y avisa de qué es
      // binario (para no intentar leerlo) y de dónde están las carpetas de
      // ejemplos, soluciones y prácticas.
      description:
        "Lista los ficheros reales de una fuente con su tipo (prosa, código, " +
        "presentación o binario) y sus carpetas. Úsala ANTES de read para " +
        "obtener la ruta exacta, y para localizar soluciones/, practicas/ o " +
        "cualquier otra carpeta sin inventarte rutas.",
      inputSchema: z.object({
        source_id: z
          .string()
          .describe("Id de la fuente, tal como lo devuelve list_sources"),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ source_id }) => {
      const result = await listDocuments(source_id);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
