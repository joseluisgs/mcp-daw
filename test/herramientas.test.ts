import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { env } from "cloudflare:workers";
import { d1 } from "../src/infra/d1";
import { search, tokenize } from "../src/services/search";
import { getUnit, parseReadme } from "../src/services/unit";
import { getModule, getOutcomes } from "../src/services/module";
import { listDocuments } from "../src/services/tree";
import { listUpdates } from "../src/services/updates";
import { asegurarEsquema } from "./asegurar-esquema";
import { mockearDescubrimiento, sembrarFuentes } from "./fixtures";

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
