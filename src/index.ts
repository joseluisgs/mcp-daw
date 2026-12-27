// Esqueleto mínimo del paso 1: aún no hay MCP, solo comprobamos que el Worker
// arranca y responde en /mcp. Las herramientas llegan en los pasos 2-4.
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/mcp") {
      return new Response("mcp-daw: OK (esqueleto sin MCP todavía)", {
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};
