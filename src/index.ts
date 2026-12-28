import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";
import { reindexOne } from "./services/indexer";

// createMcpHandler construye un servidor nuevo por petición (estado cero), así
// que no hacen falta Durable Objects ni sesiones: todo lo persistente irá a KV.
const handler = createMcpHandler(createServer);

export default {
  async fetch(request, _env, ctx) {
    const { pathname } = new URL(request.url);

    // El MCP vive en /mcp (la URL que se da a los alumnos y a los agentes).
    if (pathname === "/mcp") {
      return handler(request, _env, ctx);
    }

    // Raíz: comprobación de vida y mapa del endpoint. Útil para saber que el
    // Worker está desplegado sin tener que hacer una llamada MCP.
    if (pathname === "/") {
      return Response.json({
        name: "mcp-daw",
        status: "ok",
        endpoint: "/mcp",
        tools: [
          "list_sources",
          "get_unit",
          "get_module",
          "list_outcomes",
          "list_documents",
          "search",
          "read",
          "list_updates",
        ],
      });
    }

    return new Response("Not found", { status: 404 });
  },

  // Reindexado automático: un repo por disparo (rotando cursor), como manda
  // el diseño — el plan gratuito limita las subpeticiones por petición.
  async scheduled(_event, _env, ctx) {
    ctx.waitUntil(reindexOne());
  },
} satisfies ExportedHandler;
