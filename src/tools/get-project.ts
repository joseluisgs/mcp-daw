import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getProject } from "../services/project";

export function registerGetProject(server: McpServer): void {
  server.registerTool(
    "get_project",
    {
      // El porqué: "explícame el proyecto" costaba cuatro llamadas
      // (get_unit → list_documents → search → read) para recomponer lo que
      // aquí sale de golpe. Los proyectos son los descubiertos de tus
      // README: no hay ninguna lista escrita a mano.
      description:
        "Ficha de un proyecto integrador: README completo (para resumir su " +
        "arquitectura) y esqueleto real del repo (carpetas, soluciones .sln, " +
        "proyectos .csproj y documentación). Úsala cuando el alumno pida " +
        "explorar, comparar o evaluar su proyecto frente al de clase. Un " +
        "nombre ambiguo devuelve los encajes en vez de elegir a ciegas.",
      inputSchema: z.object({
        project: z
          .string()
          .describe(
            'Proyecto: id ("tiendadawweb-netcore"), nombre ("Tienda Daw Web") ' +
              'o un fragmento ("tiendadawweb"). La lista está en list_sources ' +
              'con kind "project".',
          ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ project }) => {
      const result = await getProject({ project });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
