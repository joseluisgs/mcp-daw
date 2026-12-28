// Fixtures de fuentes para tests.
//
// La lista de fuentes es ahora autodescubierta (hay red por medio), así que
// los tests tienen dos caminos: sembrar la caché con una lista ya construida
// (para tests que solo quieren una fuente válida) o mockear la API de GitHub
// (para tests que quieren probar el descubrimiento). Ambos viven aquí para
// que los datos falsos sean los mismos en todos los ficheros.
import { vi } from "vitest";
import { cachePutJson, cacheKeys, ttls } from "../src/infra/cache";
import { construirFuentes } from "../src/services/discovery";
import type { Source } from "../src/sources";

/**
 * Repos falsos que existen "en GitHub". Notas:
 * - PROG y EDS llevan menos unidades que DWES a propósito: comprueba que el
 *   servidor no asume un número de unidades, sino que se limita a listar las
 *   que existen.
 * - `git-tutorial` y `PullRequest…` NO cumplen patrón: no deben aparecer.
 */
export const REPOS_FAKE: string[] = [
  // DWES: guía + 5 unidades
  "joseluisgs/DesarrolloWebEntornosServidor-00-2026-2027",
  "joseluisgs/DesarrolloWebEntornosServidor-01-2026-2027",
  "joseluisgs/DesarrolloWebEntornosServidor-02-2026-2027",
  "joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027",
  "joseluisgs/DesarrolloWebEntornosServidor-04-2026-2027",
  "joseluisgs/DesarrolloWebEntornosServidor-05-2026-2027",
  // PROG: guía + 3 unidades (las otras aún no existen)
  "joseluisgs/Programacion-00-2026-2027",
  "joseluisgs/Programacion-01-2026-2027",
  "joseluisgs/Programacion-02-2026-2027",
  "joseluisgs/Programacion-03-2026-2027",
  // EDS: guía + 2 unidades (las otras aún no existen)
  "joseluisgs/EntornosDesarrollo-00-2026-2027",
  "joseluisgs/EntornosDesarrollo-01-2026-2027",
  "joseluisgs/EntornosDesarrollo-02-2026-2027",
  // Transparencias
  "joseluisgs/slidev-presentaciones-2026-2027",
  // Repos de proyectos (los enlazan los README de unidad)
  "joseluisgs/TiendaDawApi-NetCore",
  "joseluisgs/TiendaDawWeb-NetCore",
  // Curso pasado: NO debe descubrirse (el patrón es del año vigente)
  "joseluisgs/Programacion-06-2025-2026",
  // Fuera de patrón: deben ignorarse aunque existan
  "joseluisgs/git-tutorial",
  "joseluisgs/PullRequestEntornos1DAW-2026-2027",
];

/** READMEs falsos de las unidades (de aquí salen los proyectos). */
export const READMES_FAKE: Record<string, string> = {
  // Guía del módulo: en tus guías los RA vienen como lista numerada 1..N
  // (el orden oficial del RD 405/2023), que se rotula como RA1..RAN.
  "DesarrolloWebEntornosServidor-00-2026-2027": `# Guía DWES — Desarrollo Web en Entorno de Servidor

## Contenido
1. [Introducción y arquitectura](01-introduccion.md)
2. [Servicios web en .NET](02-servicios.md)

## Resultados de Aprendizaje y Criterios de Evaluación
1. Conoce la arquitectura cliente-servidor de la web.

   - a) Se ha identificado la arquitectura cliente-servidor.

2. Desarrolla servicios web REST en .NET.

   - a) Se han creado servicios que cumplen las restricciones de la norma.
`,
  "DesarrolloWebEntornosServidor-02-2026-2027": `# Servicios web

## Contenido
1. [REST](02-rest-api.md)

## Proyecto integrador
Los proyectos realizados en clase:
- [Tienda Daw API](https://github.com/joseluisgs/TiendaDawApi-NetCore)
- [Tienda Daw Web](https://github.com/joseluisgs/TiendaDawWeb-NetCore)
- [Repo borrado](https://github.com/joseluisgs/ProyectoBorrado)
- [Web externa](https://ejemplo.com/nada)

## Resultados de Aprendizaje y Criterios de Evaluación
- RA6: Acceso a almacenes de datos.
`,
  "DesarrolloWebEntornosServidor-04-2026-2027": `# Aplicaciones híbridas

## Proyecto integrador
- [Cliente de la API](https://github.com/joseluisgs/TiendaDawApi-NetCore/tree/main/TiendaApi.Clients)

## Resultados de Aprendizaje y Criterios de Evaluación
- RA9: Híbridas.
`,
  "DesarrolloWebEntornosServidor-01-2026-2027": `# Introducción

## Contenido
1. [Introducción](01-introduccion-web.md)

## Resultados de Aprendizaje y Criterios de Evaluación
- RA1: Arquitecturas.
`,
};

/** Fuentes construidas sin proyectos (suficiente para tests que no los necesitan). */
export function fuentesFake(): Source[] {
  return construirFuentes(REPOS_FAKE);
}

/** Siembra la lista descubierta en KV para no depender de la red. */
export async function sembrarFuentes(): Promise<void> {
  await cachePutJson(cacheKeys.sources, fuentesFake(), ttls.sources);
}

/**
 * Mock de GitHub para el descubrimiento: la API de repos del owner y los
 * README de las unidades. Devuelve el spy para contar llamadas.
 */
export function mockearDescubrimiento(): ReturnType<typeof vi.spyOn> {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);

    if (url.includes("api.github.com/users/") && url.includes("/repos")) {
      // Una sola página: el test no necesita paginar.
      return Response.json(REPOS_FAKE.map((r) => ({ name: r.split("/")[1] })));
    }

    if (url.includes("api.github.com/repos/")) {
      // Metadatos de un repo (fetchRepoMeta): rama por defecto.
      return Response.json({ default_branch: "main" });
    }

    if (url.includes("raw.githubusercontent.com")) {
      // https://raw.githubusercontent.com/<owner>/<repo>/<rama>/<ruta>
      const partes = url.split("/").map(decodeURIComponent).slice(4);
      const [repo, , ruta] = partes;
      const contenido =
        ruta === "README.md" ? READMES_FAKE[`${repo}`] : undefined;
      if (contenido === undefined) return new Response("no", { status: 404 });
      return new Response(contenido);
    }

    throw new Error(`URL no soportada en test: ${url}`);
  });
}
