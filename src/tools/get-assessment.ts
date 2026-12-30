import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getAssessment } from "../services/assessment";

export function registerGetAssessment(server: McpServer): void {
  server.registerTool(
    "get_assessment",
    {
      // El porqué: evaluar el trabajo de un alumno era la cadena más larga
      // (list_outcomes → get_unit → list_documents → search → read). Aquí
      // sale el criterio de evaluación de golpe. El servidor NO ve el
      // código del alumno: este kit trae el patrón de clase y el agente
      // compara con el código que lee en local.
      description:
        "Kit de evaluación de una unidad para valorar el trabajo de un " +
        "alumno: RA y CCEE literales (tal como los escribe el profesor), " +
        "prácticas entregables, carpetas de soluciones oficiales, índice de " +
        "apuntes y proyectos de clase. Úsala cuando te pidan evaluar, " +
        "corregir o comparar un proyecto o una práctica contra lo visto en " +
        "clase: el veredicto va criterio por criterio, citando el fichero " +
        "de referencia. El código del alumno léelo tú con tus herramientas " +
        "de ficheros; este kit solo trae el criterio.",
      inputSchema: z.object({
        unit: z
          .string()
          .describe('Unidad: "dwes-UD03" (calificada) o "UD03" solo si el módulo es único'),
        module: z
          .string()
          .optional()
          .describe('Módulo ("dwes", "prog", "eds") si pasas la unidad sin calificar'),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ unit, module }) => {
      const result = await getAssessment({ unit, module });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        ...(result.ok ? {} : { isError: true }),
      };
    },
  );
}
