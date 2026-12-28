import { McpServer } from "@modelcontextprotocol/server";
import { registerListSources } from "./tools/list-sources";
import { registerRead } from "./tools/read";
import { registerSearch } from "./tools/search";
import { registerListDocuments } from "./tools/list-documents";
import { registerGetUnit } from "./tools/get-unit";
import { registerGetModule } from "./tools/get-module";
import { registerListOutcomes } from "./tools/list-outcomes";
import { registerListUpdates } from "./tools/list-updates";

// Fábrica del servidor MCP. createMcpHandler la llama en CADA petición
// (estado cero), así que aquí no puede guardarse ningún estado entre llamadas:
// todo lo que necesite persistencia vivirá en KV, no en esta instancia.
export function createServer(): McpServer {
  const server = new McpServer({
    name: "mcp-daw",
    version: "0.1.0",
  });

  // Herramientas cerradas en ocho: descubrir, navegar (módulo y unidad),
  // evaluar (RA), buscar, leer y novedades.
  registerListSources(server);
  registerRead(server);
  registerSearch(server);
  registerListDocuments(server);
  registerGetUnit(server);
  registerGetModule(server);
  registerListOutcomes(server);
  registerListUpdates(server);

  return server;
}
