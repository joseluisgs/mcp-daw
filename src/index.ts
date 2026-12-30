import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";
import {
  atenderPeticionReindex,
  autoReindexSiCaducado,
  reindexOne,
} from "./services/indexer";

// createMcpHandler construye un servidor nuevo por petición (estado cero), así
// que no hacen falta Durable Objects ni sesiones: todo lo persistente irá a KV.
const handler = createMcpHandler(createServer);

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    // El MCP vive en /mcp (la URL que se da a los alumnos y a los agentes).
    if (pathname === "/mcp") {
      // Auto-reindexado (arquitectura §7.1): si el índice está caducado se
      // rehace en segundo plano con waitUntil — la respuesta no espera. El
      // freno y la caducidad viven dentro de la función.
      ctx.waitUntil(autoReindexSiCaducado());
      return handler(request, env, ctx);
    }

    // Reindexado a demanda: lo llama GitHub Actions (y un curl manual con
    // Bearer). Autenticado y acotado a UNA pasada por petición — la misma
    // que el cron — por el límite de CPU del plan gratuito.
    if (pathname === "/reindex" && request.method === "POST") {
      return atenderPeticionReindex(request, env.REINDEX_TOKEN);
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
          "get_practice",
          "get_project",
          "get_assessment",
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
} satisfies ExportedHandler<Cloudflare.Env>;
