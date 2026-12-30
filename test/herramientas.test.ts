import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { env } from "cloudflare:workers";
import { d1 } from "../src/infra/d1";
import { search, tokenize } from "../src/services/search";
import { getUnit, parseReadme } from "../src/services/unit";
import { getModule, getOutcomes } from "../src/services/module";
import { listDocuments } from "../src/services/tree";
import { listUpdates } from "../src/services/updates";
import { getPractice } from "../src/services/practice";
import { getProject } from "../src/services/project";
import { getAssessment } from "../src/services/assessment";
import { asegurarEsquema } from "./asegurar-esquema";
import { mockearDescubrimiento, sembrarFuentes, READMES_FAKE, REPOS_FAKE } from "./fixtures";

beforeAll(asegurarEsquema);

// La KV comparte estado entre tests del archivo (mismo caso que en read.test):
// se limpia a mano para que la caché no enmascare lo que se quiere probar.
beforeEach(async () => {
  const lista = await env.CACHE.list();
  await Promise.all(lista.keys.map((k) => env.CACHE.delete(k.name)));
  await d1.pruneUpdates(new Date(Date.now() + 86_400_000).toISOString());
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("tokenize", () => {
  test("quita acentos, palabras vacías y letras sueltas", () => {
    expect(tokenize("¿Cómo hacer validación de formularios?")).toEqual([
      "hacer",
      "validacion",
      "formularios",
    ]);
    expect(tokenize("el y la de")).toEqual([]);
    expect(tokenize("a b c d")).toEqual([]);
  });
});

describe("search", () => {
  beforeEach(async () => {
    // Las unidades se validan contra las fuentes descubiertas: se siembra la
    // lista para no depender de la red.
    await sembrarFuentes();
    await d1.deleteDocs("profe/busqueda");
    await d1.replaceDocs("profe/busqueda", "ud03.md", [
      {
        // Calificada: es lo que escribe el índice (y lo que pide search).
        unidad: "dwes-UD03",
        tipo: "notes",
        titulo: "Validaciones",
        seq: 0,
        texto: "El servidor debe validar los formularios además del navegador",
      },
    ]);
    await d1.replaceDocs("profe/busqueda", "proyecto.cs", [
      {
        unidad: "dwes-UD02,dwes-UD04",
        tipo: "project",
        titulo: "PedidoService",
        seq: 0,
        texto: "Clase que gestiona los pedidos con patron repository",
      },
    ]);
  });

  test("encuentra por concepto y devuelve cita completa", async () => {
    const res = await search({ query: "validación de formularios", unit: "dwes-UD03" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.results.length).toBeGreaterThan(0);
    const primer = res.results[0];
    expect(primer.path).toBe("ud03.md");
    expect(primer.url).toContain("github.com/profe/busqueda/blob/HEAD/ud03.md");
    expect(primer.snippet).toContain("validar");
  });

  test("el filtro unit se aplica en el servidor (nada de unidades de más)", async () => {
    const soloUd03 = await search({ query: "validacion pedidos", unit: "dwes-UD03" });
    expect(soloUd03.ok).toBe(true);
    if (!soloUd03.ok) return;
    expect(soloUd03.results.every((r) => r.path === "ud03.md")).toBe(true);

    // Unidad servida por un proyecto con lista de unidades (UD02,UD04).
    const ud04 = await search({ query: "pedidos", unit: "dwes-UD04" });
    expect(ud04.ok).toBe(true);
    if (!ud04.ok) return;
    expect(ud04.results.some((r) => r.path === "proyecto.cs")).toBe(true);

    const ud05 = await search({ query: "pedidos", unit: "dwes-UD05" });
    expect(ud05.ok).toBe(true);
    if (!ud05.ok) return;
    expect(ud05.results).toHaveLength(0);
  });

  test("una unidad no se cruza con la de otro módulo (regresión)", async () => {
    // Reproduce el fallo real: buscando en "dwes-UD03" aparecía material de
    // EDS ("eds-UD03"), de otro curso. La unidad va calificada en el índice
    // y el filtro usa el mismo string, así que el cruce es imposible.
    const repoEds = "joseluisgs/EntornosDesarrollo-03-2026-2027";
    await d1.deleteDocs(repoEds);
    await d1.replaceDocs(repoEds, "practicas/06-practica04.md", [
      {
        unidad: "eds-UD03",
        tipo: "notes",
        titulo: "Práctica de EDS",
        seq: 0,
        texto: "validacion de formularios en los entornos de desarrollo",
      },
    ]);

    const res = await search({ query: "validacion formularios", unit: "dwes-UD03" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    // El material de la unidad pedida sigue saliendo…
    expect(res.results.some((r) => r.path === "ud03.md")).toBe(true);
    // …y el de la misma número de unidad en otro módulo, jamás.
    expect(res.results.some((r) => r.repo === repoEds)).toBe(false);

    await d1.deleteDocs(repoEds);
  });

  test("una unidad ambigua sin módulo es error, no la primera que caiga", async () => {
    // UD03 existe en DWES, PROG y EDS: servir "la primera" traería material
    // de otro curso (decisión C del profesor).
    const res = await search({ query: "validacion", unit: "UD03" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("dwes-UD03");

    // Con módulo explícito sí que se resuelve.
    const conModulo = await search({ query: "validacion", unit: "UD03", module: "dwes" });
    expect(conModulo.ok).toBe(true);
  });

  test("el filtro kind distingue apuntes de proyectos", async () => {
    const proyectos = await search({ query: "pedidos", kind: "project" });
    expect(proyectos.ok).toBe(true);
    if (!proyectos.ok) return;
    expect(proyectos.results.every((r) => r.kind === "project")).toBe(true);
  });

  test("consulta sin términos buscables da error claro", async () => {
    const res = await search({ query: "el la de y" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("validación");
  });

  test("cada resultado lleva source_id para pasar directo a read", async () => {
    // Documentos bajo un repo que SÍ es fuente descubierta (dwes-03).
    const repo = "joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027";
    await d1.deleteDocs(repo);
    await d1.replaceDocs(repo, "apuntes/validacion.md", [
      {
        unidad: "dwes-UD03",
        tipo: "notes",
        titulo: "Validación",
        seq: 0,
        texto: "El servidor valida el formulario en el lado del servidor",
      },
    ]);

    const res = await search({ query: "validacion formulario" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const hit = res.results.find((r) => r.repo === repo);
    expect(hit?.source_id).toBe("dwes-03");

    // Un repo que no es fuente no lleva id inventado.
    const ajeno = res.results.find((r) => r.repo === "profe/busqueda");
    expect(ajeno?.source_id).toBeUndefined();

    await d1.deleteDocs(repo);
  });

  test("índice vacío avisa en vez de devolver 'no hay material'", async () => {
    // Se vacía todo lo indexado en este archivo: es el estado real tras el
    // despliegue y antes del primer reindexado.
    await d1.deleteDocs("profe/busqueda");
    await d1.deleteDocs("joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027");

    const res = await search({ query: "validacion formularios" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.results).toHaveLength(0);
    expect(res.warning).toContain("list_documents");
    expect(res.warning).toContain("NO significa");
  });
});

describe("get_unit", () => {
  // Las unidades se comprueban contra las fuentes descubiertas: se siembra
  // la lista para que get_unit no dependa de la red para validar.
  beforeEach(async () => {
    await sembrarFuentes();
  });

  const README = `# Desarrollo de páginas web dinámicas en .NET

## Contenido
1. [Fundamentos de Razor](01-razor-fundamentos.md)
2. [Validaciones y seguridad](15-validaciones-seguridad.md)

## Proyecto integrador
Los proyectos realizados en clase:
- [Proyecto integrador web dinámica](https://github.com/joseluisgs/TiendaDawWeb-NetCore)

## Contenido en YouTube
- [Resumen](https://youtu.be/abc123)
- [Lista de reproducción](https://www.youtube.com/playlist?list=XYZ)

## Resultados de Aprendizaje y Criterios de Evaluación

- RA2: Escribe sentencias ejecutables por un servidor web.

  - CCEE:

    - a) Se han reconocido los mecanismos de generación de páginas.
    - b) Se han identificado las principales tecnologías.

- RA5: Desarrolla aplicaciones web separando presentación y negocio.

  - CCEE:
    - a) Se han identificado las ventajas de separar la lógica de negocio.

## Autor
Codificado con corazón por el profesor.
`;

  test("parseReadme extrae contenidos, proyectos y vídeos", () => {
    const p = parseReadme(README);
    expect(p.title).toBe("Desarrollo de páginas web dinámicas en .NET");
    expect(p.contents).toHaveLength(2);
    expect(p.contents[0]).toEqual({
      path: "01-razor-fundamentos.md",
      title: "Fundamentos de Razor",
    });
    expect(p.projects).toEqual([
      {
        name: "Proyecto integrador web dinámica",
        url: "https://github.com/joseluisgs/TiendaDawWeb-NetCore",
      },
    ]);
    expect(p.videos.map((v) => v.title)).toEqual([
      "Resumen",
      "Lista de reproducción",
    ]);
  });

  test("parseReadme extrae RA y criterios literales", () => {
    const p = parseReadme(README);
    expect(p.outcomes).toHaveLength(2);

    expect(p.outcomes[0].code).toBe("RA2");
    expect(p.outcomes[0].text).toContain("sentencias ejecutables");
    expect(p.outcomes[0].criteria).toEqual([
      { letter: "a", text: "Se han reconocido los mecanismos de generación de páginas." },
      { letter: "b", text: "Se han identificado las principales tecnologías." },
    ]);

    expect(p.outcomes[1].code).toBe("RA5");
    expect(p.outcomes[1].criteria).toHaveLength(1);
  });

  test("parseReadme acepta RA con espacio entre código y número", () => {
    // En tus README el formato varía incluso dentro del mismo módulo:
    // PROG-01 usa "- RA1:" y PROG-04 "- RA 2:". Ambos son el mismo RA.
    const p = parseReadme(`## Resultados de Aprendizaje y Criterios de Evaluación

- RA 2: Escribe y prueba programas sencillos con POO.

  - CCEE:

    - a) Se han identificado los fundamentos de la POO.

- RA6: Escribe programas que manipulan información.
`);
    expect(p.outcomes).toHaveLength(2);
    expect(p.outcomes[0].code).toBe("RA2");
    expect(p.outcomes[0].text).toBe("Escribe y prueba programas sencillos con POO.");
    expect(p.outcomes[0].criteria).toEqual([
      { letter: "a", text: "Se han identificado los fundamentos de la POO." },
    ]);
    expect(p.outcomes[1].code).toBe("RA6");
  });

  test("get_unit devuelve el README parseado y se cachea", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("api.github.com")) return Response.json({ default_branch: "main" });
      if (url.includes("raw.githubusercontent.com")) return new Response(README);
      throw new Error(`URL no soportada: ${url}`);
    });

    const primera = await getUnit("dwes-ud03");
    expect(primera.ok).toBe(true);
    if (!primera.ok) return;
    expect(primera.unidad.unit).toBe("dwes-UD03");
    expect(primera.unidad.module).toBe("dwes");
    expect(primera.unidad.projects[0].name).toContain("Proyecto integrador");
    const llamadas = spy.mock.calls.length;

    // Segunda llamada: sale de la caché, sin tocar la red.
    const segunda = await getUnit("dwes-UD03");
    expect(segunda.ok).toBe(true);
    expect(spy.mock.calls.length).toBe(llamadas);
  });

  test("unidad ambigua sin módulo pide el calificador (decisión C)", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    const res = await getUnit("UD03");
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("dwes-UD03");
    // Ni siquiera se llega a pedir el README: se rechaza antes de la red.
    expect(spy).not.toHaveBeenCalled();
  });

  test("unidad inexistente avisa y no toca la red", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    const res = await getUnit("dwes-UD99");
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("list_sources");
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("get_module", () => {
  test("resumen desde la guía y las unidades descubiertas", async () => {
    mockearDescubrimiento();

    const res = await getModule("dwes");
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.modulo.course).toBe("2DAW");
    expect(res.modulo.name).toContain("Desarrollo Web");
    expect(res.modulo.guide?.repo).toBe(
      "joseluisgs/DesarrolloWebEntornosServidor-00-2026-2027",
    );
    // Las unidades salen del descubrimiento (los fixtures), de una lista
    // escrita en el servicio. Van calificadas: el agente puede pasar el
    // valor tal cual a get_unit/search sin recomponer nada.
    expect(res.modulo.units).toEqual([
      "dwes-UD01",
      "dwes-UD02",
      "dwes-UD03",
      "dwes-UD04",
      "dwes-UD05",
    ]);
    // RA de la guía, en el formato numerado que usas tú.
    expect(res.modulo.outcomes.map((o) => o.code)).toEqual(["RA1", "RA2"]);
    expect(res.modulo.outcomes[0].criteria).toHaveLength(1);
  });

  test("módulo inexistente avisa con los disponibles", async () => {
    // El fallo ocurre antes de tocar la red: ni siquiera se descubre nada.
    const res = await getModule("smt");
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("list_sources");
  });
});

describe("list_outcomes", () => {
  test("del módulo entero salen de la guía", async () => {
    mockearDescubrimiento();

    const res = await getOutcomes({ module: "dwes" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.scope).toEqual({ module: "dwes" });
    expect(res.outcomes.map((o) => o.code)).toEqual(["RA1", "RA2"]);
    expect(res.outcomes[1].criteria[0].text).toContain("servicios");
  });

  test("de una unidad concreta salen de su README", async () => {
    mockearDescubrimiento();

    const res = await getOutcomes({ unit: "dwes-UD02" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.scope).toEqual({ unit: "dwes-UD02" });
    expect(res.outcomes.map((o) => o.code)).toEqual(["RA6"]);
  });

  test("sin unit ni module pide que se indique alguno", async () => {
    const res = await getOutcomes({});
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("module");
  });

  test("unidad ambigua sin módulo pide el calificador", async () => {
    await sembrarFuentes();
    const res = await getOutcomes({ unit: "UD03" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("dwes-UD03");
  });
});

describe("list_documents", () => {
  beforeEach(async () => {
    // El source_id se valida contra las fuentes descubiertas.
    await sembrarFuentes();
  });

  test("devuelve archivos con tipo y carpetas derivadas", async () => {
    // Se siembra el árbol de una fuente REAL (dwes-00) para que el test no
    // dependa ni del estado del e2e ni de la red.
    const repo = "joseluisgs/DesarrolloWebEntornosServidor-00-2026-2027";
    await d1.deleteDocs(repo);
    await d1.upsertTree(repo, { path: "README.md", sha: "1", kind: "prose" });
    await d1.upsertTree(repo, { path: "soluciones/Ejemplo.cs", sha: "2", kind: "code" });
    await d1.upsertTree(repo, { path: "images/logo.png", sha: "3", kind: "binary" });

    const res = await listDocuments("dwes-00");
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.source.repo).toBe(repo);
    const rutas = res.tree.map((t) => t.path);
    expect(rutas).toContain("README.md");
    expect(rutas).toContain("soluciones/");
    expect(rutas).toContain("soluciones/Ejemplo.cs");
    const codigo = res.tree.find((t) => t.path === "soluciones/Ejemplo.cs");
    expect(codigo?.kind).toBe("code");
    expect(res.tree.find((t) => t.path === "images/logo.png")?.kind).toBe("binary");
  });

  test("source_id desconocido da error claro", async () => {
    const res = await listDocuments("nada");
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("list_sources");
  });
});

describe("list_updates", () => {
  test("devuelve lo registrado por el reindexado en la ventana pedida", async () => {
    await d1.recordUpdate("profe/novedades", "apunte-nuevo.md", "added");
    await d1.recordUpdate("profe/novedades", "apunte-viejo.md", "deleted");

    const res = await listUpdates(7);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const mios = res.updates.filter((u) => u.repo === "profe/novedades");
    expect(mios).toHaveLength(2);
    expect(mios.map((u) => u.action).sort()).toEqual(["added", "deleted"]);
    expect(res.since).toBeTruthy();
  });

  test("días fuera de rango se recortan, no dan error", async () => {
    const res = await listUpdates(9999);
    expect(res.ok).toBe(true);
  });
});

describe("get_practice", () => {
  const REPO = "joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027";
  const REPO01 = "joseluisgs/DesarrolloWebEntornosServidor-01-2026-2027";

  beforeEach(async () => {
    await sembrarFuentes();

    // Árbol de la unidad: cuatro prácticas (una de ellas ambigua con otra),
    // una carpeta de soluciones y un apunte suelto.
    await d1.deleteTree(REPO);
    const entradas = [
      { path: "practicas/01-test.md", sha: "t1", kind: "prose" },
      { path: "practicas/02-cuestionario.md", sha: "t2", kind: "prose" },
      { path: "practicas/03-practica-tienda-funkos.md", sha: "t3", kind: "prose" },
      { path: "practicas/04-practica-api-rest.md", sha: "t4", kind: "prose" },
      { path: "soluciones/06-ProductosIdentity/Login.cshtml", sha: "s1", kind: "code" },
      { path: "19-autenticacion-identity.md", sha: "a1", kind: "prose" },
    ];
    for (const entrada of entradas) await d1.upsertTree(REPO, entrada);

    // La unidad 01 existe pero publicada sin prácticas.
    await d1.deleteTree(REPO01);
    await d1.upsertTree(REPO01, {
      path: "01-introduccion-web.md",
      sha: "i1",
      kind: "prose",
    });

    // Red: metadatos de cualquier fichero + contenido con el enunciado.
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("api.github.com/repos/") && url.includes("/contents/")) {
        const path = decodeURIComponent(url.split("/contents/")[1]);
        return Response.json({
          type: "file",
          sha: "abc123",
          html_url: `https://github.com/${REPO}/blob/HEAD/${path}`,
          download_url: `https://raw.githubusercontent.com/${REPO}/main/${path}`,
        });
      }
      if (url.includes("raw.githubusercontent.com")) {
        return new Response(
          "# Construcción de la tienda de Funkos\n\nEnunciado de la práctica de clase.\n",
        );
      }
      throw new Error(`URL no soportada en test: ${url}`);
    });
  });

  test("sin practice lista las prácticas y las carpetas de soluciones", async () => {
    const res = await getPractice({ unit: "dwes-UD03" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.available).toEqual([
      "practicas/01-test.md",
      "practicas/02-cuestionario.md",
      "practicas/03-practica-tienda-funkos.md",
      "practicas/04-practica-api-rest.md",
    ]);
    expect(res.practice).toBeNull();
    expect(res.solutions).toEqual(["soluciones/06-ProductosIdentity/"]);
  });

  test("por número devuelve el enunciado entero con su URL de cita", async () => {
    const res = await getPractice({ unit: "dwes-UD03", practice: "3" });
    expect(res.ok).toBe(true);
    if (!res.ok || !res.practice) return;
    expect(res.practice.path).toBe("practicas/03-practica-tienda-funkos.md");
    expect(res.practice.title).toBe("Construcción de la tienda de Funkos");
    expect(res.practice.content).toContain("Enunciado de la práctica");
    expect(res.practice.url).toContain("github.com");
    expect(res.practice.truncated).toBe(false);
    // Las demás siguen disponibles sin otra llamada.
    expect(res.available).toHaveLength(4);
  });

  test("nombre ambiguo devuelve los encajes, no el primero que caiga", async () => {
    const res = await getPractice({ unit: "dwes-UD03", practice: "practica" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.practice).toBeNull();
    expect(res.matches).toEqual([
      "practicas/03-practica-tienda-funkos.md",
      "practicas/04-practica-api-rest.md",
    ]);
  });

  test("sin coincidencias da error con el listado disponible", async () => {
    const res = await getPractice({ unit: "dwes-UD03", practice: "mongodb" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("01-test.md");
  });

  test("unidad sin prácticas avisa en vez de inventar", async () => {
    const res = await getPractice({ unit: "dwes-UD01", practice: "1" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("practicas/");
    expect(res.error).toContain("list_documents");
  });

  test("unidad ambigua sin módulo pide el calificador", async () => {
    const res = await getPractice({ unit: "UD03", practice: "3" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("dwes-UD03");
  });
});

describe("get_project", () => {
  const REPO_PROY = "joseluisgs/TiendaDawWeb-NetCore";
  const README_PROYECTO = `# Tienda WalaDaw — Marketplace de segunda mano

## Arquitectura
Solución con proyecto compartido por capas: Data, Services y Validators,
con dos frontales (MVC y Razor Pages) y tests E2E.
`;

  beforeEach(async () => {
    // Árbol realista del proyecto: es lo que la ficha debe recomponer.
    await d1.deleteTree(REPO_PROY);
    const entradas = [
      { path: "README.md", sha: "r1", kind: "prose" },
      { path: "TiendaDawWeb.slnx", sha: "r2", kind: "code" },
      { path: "TiendaDawWeb.Mvc/TiendaDawWeb.Mvc.csproj", sha: "r3", kind: "code" },
      { path: "TiendaDawWeb.Shared/Services/CarritoService.cs", sha: "r4", kind: "code" },
      { path: "doc/architecture.md", sha: "r5", kind: "prose" },
      { path: "doc/testing.md", sha: "r6", kind: "prose" },
      { path: "images/logo.png", sha: "r7", kind: "binary" },
    ];
    for (const entrada of entradas) await d1.upsertTree(REPO_PROY, entrada);

    // Red completa: descubrimiento de fuentes, metadatos y README. El
    // proyecto sale enlazado en el README de dwes-02 (fixture), igual que
    // en los README reales.
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("api.github.com/users/") && url.includes("/repos")) {
        return Response.json(REPOS_FAKE.map((r) => ({ name: r.split("/")[1] })));
      }
      if (url.includes("/contents/")) {
        const path = decodeURIComponent(url.split("/contents/")[1]);
        return Response.json({
          type: "file",
          sha: "p1",
          html_url: `https://github.com/${REPO_PROY}/blob/HEAD/${path}`,
          download_url: `https://raw.githubusercontent.com/${REPO_PROY}/main/${path}`,
        });
      }
      if (url.includes("raw.githubusercontent.com")) {
        // slice(4) omite el owner, igual que en los fixtures de descubrimiento.
        const [repo, , ruta] = url.split("/").map(decodeURIComponent).slice(4);
        if (ruta === "README.md" && repo === "TiendaDawWeb-NetCore") {
          return new Response(README_PROYECTO);
        }
        const readme = READMES_FAKE[repo];
        if (ruta === "README.md" && readme) return new Response(readme);
        return new Response("no", { status: 404 });
      }
      if (url.includes("api.github.com/repos/")) {
        return Response.json({ default_branch: "main" });
      }
      throw new Error(`URL no soportada en test: ${url}`);
    });
  });

  test("ficha completa: README, carpetas, solución y documentación", async () => {
    const res = await getProject({ project: "tiendadawweb-netcore" });
    expect(res.ok).toBe(true);
    if (!res.ok || !res.project) return;
    expect(res.project.repo).toBe(REPO_PROY);
    expect(res.project.units).toContain("dwes-UD02");
    expect(res.project.readme.title).toContain("Tienda WalaDaw");
    expect(res.project.readme.content).toContain("MVC y Razor Pages");
    expect(res.project.structure.solutions).toEqual(["TiendaDawWeb.slnx"]);
    expect(res.project.structure.projects).toContain(
      "TiendaDawWeb.Mvc/TiendaDawWeb.Mvc.csproj",
    );
    expect(res.project.structure.docs).toContain("doc/architecture.md");
    expect(res.project.structure.docs).toContain("README.md");
    // Solo primer nivel de carpetas: sin volcar el interior del repo.
    expect(res.project.structure.folders).toContain("doc/");
    expect(res.project.structure.folders).not.toContain("doc/testing.md");
  });

  test("nombre sin ambigüedad se resuelve aunque no sea el id exacto", async () => {
    const res = await getProject({ project: "TiendaDawWeb" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.project?.id).toBe("tiendadawweb-netcore");
    expect(res.matches).toHaveLength(0);
  });

  test("fragmento ambiguo devuelve los encajes, no el primero que caiga", async () => {
    const res = await getProject({ project: "tiendadaw" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.project).toBeNull();
    expect(res.matches.map((m) => m.id)).toEqual([
      "tiendadawapi-netcore",
      "tiendadawweb-netcore",
    ]);
    expect(res.available).toContain("tiendadawweb-netcore");
  });

  test("proyecto inexistente da error con los disponibles", async () => {
    const res = await getProject({ project: "nada" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("tiendadawweb-netcore");
  });
});

describe("get_assessment", () => {
  const REPO = "joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027";
  const README = `# Desarrollo de páginas web dinámicas en .NET

## Contenido
1. [Fundamentos de Razor](01-razor-fundamentos.md)
2. [Validaciones y seguridad](15-validaciones-seguridad.md)

## Proyecto integrador
- [Proyecto integrador web dinámica](https://github.com/joseluisgs/TiendaDawWeb-NetCore)

## Resultados de Aprendizaje y Criterios de Evaluación
- RA2: Escribe sentencias ejecutables por un servidor web.
  - CCEE:
    - a) Se han reconocido los mecanismos de generación de páginas.
    - b) Se han identificado las principales tecnologías.
- RA5: Desarrolla aplicaciones web separando presentación y negocio.
  - CCEE:
    - a) Se han identificado las ventajas de separar la lógica de negocio.
`;

  beforeEach(async () => {
    await sembrarFuentes();

    // Entregables y referencia en el árbol de la unidad.
    await d1.deleteTree(REPO);
    const entradas = [
      { path: "practicas/01-test.md", sha: "t1", kind: "prose" },
      { path: "practicas/03-practica-tienda-funkos.md", sha: "t2", kind: "prose" },
      { path: "soluciones/06-ProductosIdentity/Login.cshtml", sha: "s1", kind: "code" },
      { path: "01-razor-fundamentos.md", sha: "a1", kind: "prose" },
    ];
    for (const entrada of entradas) await d1.upsertTree(REPO, entrada);

    // Red: metadatos del repo + README de la unidad con RA y CCEE.
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("raw.githubusercontent.com")) return new Response(README);
      if (url.includes("api.github.com")) return Response.json({ default_branch: "main" });
      throw new Error(`URL no soportada en test: ${url}`);
    });
  });

  test("kit completo: criterios literales, entregables y referencia", async () => {
    const res = await getAssessment({ unit: "dwes-UD03" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.unit.unit).toBe("dwes-UD03");
    expect(res.unit.title).toContain("páginas web dinámicas");

    // El criterio llega literal, sin interpretar (así lo escribe él).
    expect(res.outcomes.map((o) => o.code)).toEqual(["RA2", "RA5"]);
    expect(res.outcomes[0].criteria[0].text).toContain("generación de páginas");

    // Qué se entrega y con qué comparar.
    expect(res.deliverables.practices).toEqual([
      "practicas/01-test.md",
      "practicas/03-practica-tienda-funkos.md",
    ]);
    expect(res.reference.solutions).toEqual(["soluciones/06-ProductosIdentity/"]);
    expect(res.reference.contents.map((c) => c.path)).toContain(
      "01-razor-fundamentos.md",
    );
    expect(res.reference.projects[0].name).toContain("Proyecto integrador");
  });

  test("unidad ambigua sin módulo pide el calificador", async () => {
    const res = await getAssessment({ unit: "UD03" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("dwes-UD03");
  });

  test("unidad sin prácticas devuelve el kit con entregables vacíos", async () => {
    const repo01 = "joseluisgs/DesarrolloWebEntornosServidor-01-2026-2027";
    await d1.deleteTree(repo01);
    await d1.upsertTree(repo01, { path: "01-introduccion.md", sha: "i1", kind: "prose" });

    const res = await getAssessment({ unit: "dwes-UD01" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // Sin prácticas publicadas no se inventa ninguna: lista vacía.
    expect(res.deliverables.practices).toEqual([]);
  });
});
