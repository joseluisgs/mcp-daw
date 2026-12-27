import { McpServer } from "@modelcontextprotocol/server";
import { registerListSources } from "./tools/list-sources";

// Fábrica del servidor MCP. createMcpHandler la llama en CADA petición
// (estado cero), así que aquí no puede guardarse ningún estado entre llamadas:
// todo lo que necesite persistencia vivirá en KV, no en esta instancia.
export function createServer(): McpServer {
  const server = new McpServer({
    name: "mcp-daw",
    version: "0.1.0",
  });

  // Herramientas, en el orden del plan. Irán añadiéndose en los pasos 3-4:
  // read, search y list_updates.
  registerListSources(server);

  return server;
}
