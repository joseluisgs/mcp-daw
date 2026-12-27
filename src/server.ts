import { McpServer } from "@modelcontextprotocol/server";
import { registerListSources } from "./tools/list-sources";
import { registerRead } from "./tools/read";

// Fábrica del servidor MCP. createMcpHandler la llama en CADA petición
// (estado cero), así que aquí no puede guardarse ningún estado entre llamadas:
// todo lo que necesite persistencia vivirá en KV, no en esta instancia.
export function createServer(): McpServer {
  const server = new McpServer({
    name: "mcp-daw",
    version: "0.1.0",
  });

  // Herramientas, en el orden del plan. Irán añadiéndose en el paso 4:
  // search, list_documents, get_unit y list_updates.
  registerListSources(server);
  registerRead(server);

  return server;
}
