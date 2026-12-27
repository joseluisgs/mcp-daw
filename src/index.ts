import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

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
        tools: ["list_sources", "read"],
      });
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler;
