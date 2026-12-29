import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { d1 } from "../src/infra/d1";
import { reindexRepo, purgarFuentesDadasDeBaja } from "../src/services/indexer";
import type { Source } from "../src/sources";
import { extractMarkdown } from "../src/indexer/extract/markdown";
import { extractSlidev } from "../src/indexer/extract/slidev";
import { extractCode } from "../src/indexer/extract/code";
import { classifyFile } from "../src/indexer/classifier";
import { asegurarEsquema } from "./asegurar-esquema";

beforeAll(asegurarEsquema);

// Fuente falsa: el indexador trabaja sobre cualquier Source, así que el test
// no depende de tus repos reales ni toca la red. Las unidades van calificadas
// igual que las que construye el descubrimiento.
const FUENTE: Source = {
  id: "test-idx",
  kind: "notes",
  course: "2DAW",
  units: ["dwes-UD01"],
  name: "Repo de prueba",
  repo: "profe/repo-idx",
  url: "https://github.com/profe/repo-idx",
};

const APUNTE = "# Título\n\n## Validación\n\nEl servidor valida el formulario.\n\n## Seguridad\n\nUsa tokens.";
const CODIGO = "// Comenta el patrón Strategy\npublic class PagoContext {\n  public void Ejecutar() { }\n}";
const DIAPOSITIVA = '---\ntheme: ../\ntitle: "Intro"\n---\n\n# Portada\n\n<TipBox title="Clave">Valida en el servidor</TipBox>\n';

interface ArbolFake {
  tree: Array<{ path: string; sha: string; type: string }>;
}

function instalarRed(opts: {
  arbol: ArbolFake;
  ficheros?: Record<string, string>;
}) {
  const descargas: string[] = [];
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("/git/trees/")) return Response.json(opts.arbol);
    if (url.match(/^https:\/\/api\.github\.com\/repos\/profe\/repo-idx$/)) {
      return Response.json({ default_branch: "main" });
    }
    if (url.includes("raw.githubusercontent.com")) {
      // https://raw.githubusercontent.com/<owner>/<repo>/<rama>/<ruta>
      const path = decodeURIComponent(url.split("/").slice(6).join("/"));
      const contenido = opts.ficheros?.[path];
      descargas.push(path);
      if (contenido === undefined) return new Response("no", { status: 404 });
      return new Response(contenido);
    }
    throw new Error(`URL no soportada en test: ${url}`);
  });
  return { spy, descargas };
}

beforeEach(async () => {
  await d1.deleteDocs(FUENTE.repo);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("reindexRepo", () => {
  test("primera pasada: indexa prosa, código y registra binarios sin descargarlos", async () => {
    const { descargas } = instalarRed({
      arbol: {
        tree: [
          { path: "apunte.md", sha: "a1", type: "blob" },
          { path: "soluciones/Pago.cs", sha: "b1", type: "blob" },
          { path: "images/logo.png", sha: "c1", type: "blob" },
          { path: "bin/pepino.dll", sha: "d1", type: "blob" },
        ],
      },
      ficheros: { "apunte.md": APUNTE, "soluciones/Pago.cs": CODIGO },
    });

    const res = await reindexRepo(FUENTE);

    expect(res.procesados).toBe(2); // apunte + código
    expect(res.pendientes).toBe(0);
    // Los binarios se registran pero no se descargan; `bin/` ni se registra.
    expect(descargas.sort()).toEqual(["apunte.md", "soluciones/Pago.cs"]);

    const arbol = await d1.listTrees(FUENTE.repo);
    expect(arbol.map((e) => e.path).sort()).toEqual([
      "apunte.md",
      "images/logo.png",
      "soluciones/Pago.cs",
    ]);

    // La prosa se busca por concepto…
    const hits = await d1.search({ terminos: ["validacion"], limit: 10 });
    expect(hits.some((h) => h.path === "apunte.md")).toBe(true);
    // …y el código por su símbolo o comentario.
    const codigo = await d1.search({ terminos: ["pagocontext"], limit: 10 });
    expect(codigo.some((h) => h.path === "soluciones/Pago.cs")).toBe(true);
  });

  test("segunda pasada sin cambios: no descarga nada", async () => {
    const { descargas } = instalarRed({
      arbol: { tree: [{ path: "apunte.md", sha: "a1", type: "blob" }] },
      ficheros: { "apunte.md": APUNTE },
    });

    await reindexRepo(FUENTE);
    const trasPrimera = descargas.length;
    expect(trasPrimera).toBe(1);

    const segunda = await reindexRepo(FUENTE);
    expect(segunda.procesados).toBe(0);
    expect(descargas.length).toBe(trasPrimera); // ni una descarga más
  });

  test("un fichero cambiado (SHA distinto) se reindexa solo", async () => {
    const arbolViejo = { tree: [{ path: "apunte.md", sha: "a1", type: "blob" }] };
    const { descargas } = instalarRed({
      arbol: arbolViejo,
      ficheros: { "apunte.md": APUNTE },
    });
    await reindexRepo(FUENTE);

    // El profesor edita el apunte → cambia el SHA.
    instalarRed({
      arbol: { tree: [{ path: "apunte.md", sha: "a2", type: "blob" }] },
      ficheros: { "apunte.md": APUNTE + "\n\nNueva sección con zetaeta1." },
    });
    const res = await reindexRepo(FUENTE);

    expect(res.procesados).toBe(1);
    const hits = await d1.search({ terminos: ["zetaeta1"], limit: 5 });
    expect(hits).toHaveLength(1);
  });

  test("un fichero borrado desaparece también del índice de búsqueda", async () => {
    const { } = instalarRed({
      arbol: { tree: [{ path: "apunte.md", sha: "a1", type: "blob" }] },
      ficheros: { "apunte.md": APUNTE },
    });
    await reindexRepo(FUENTE);
    expect(
      (await d1.search({ terminos: ["validacion"], limit: 5 })).length,
    ).toBeGreaterThan(0);

    // Se borra el apunte del repo.
    instalarRed({ arbol: { tree: [] } });
    const res = await reindexRepo(FUENTE);

    expect(res.borrados).toBe(1);
    expect(
      (await d1.search({ terminos: ["validacion"], limit: 5 })).length,
    ).toBe(0);
    expect(await d1.listTrees(FUENTE.repo)).toHaveLength(0);
  });

  test("el límite de ficheros por pasada deja pendientes sin atascar el cursor", async () => {
    const muchos = Array.from({ length: 30 }, (_, i) => ({
      path: `apunte-${i}.md`,
      sha: `s${i}`,
      type: "blob",
    }));
    const ficheros = Object.fromEntries(
      muchos.map((f) => [f.path, `# Doc ${f.path}\n\nContenido suficiente.`]),
    );
    instalarRed({ arbol: { tree: muchos }, ficheros });

    const res = await reindexRepo(FUENTE);
    expect(res.procesados).toBe(8); // presupuesto por CPU, no por subpeticiones
    expect(res.pendientes).toBe(22);

    const segunda = await reindexRepo(FUENTE);
    expect(segunda.procesados).toBe(8); // sigue en su presupuesto
    expect(segunda.pendientes).toBe(14);
  });

  test("las transparencias se guardan calificadas con la carpeta de su módulo", async () => {
    const FUENTE_SLIDES: Source = {
      id: "slides-dwes",
      kind: "slides",
      course: "2DAW",
      name: "Presentaciones DWES",
      repo: FUENTE.repo,
      path: "DWES",
      url: "https://github.com/profe/repo-idx/tree/main/DWES",
    };
    instalarRed({
      arbol: { tree: [{ path: "DWES/UD03.md", sha: "s1", type: "blob" }] },
      ficheros: { "DWES/UD03.md": DIAPOSITIVA },
    });

    await reindexRepo(FUENTE_SLIDES);

    // La carpeta (DWES) califica el UD03 del nombre: casa con "dwes-UD03"…
    const conModulo = await d1.search({
      terminos: ["valida"],
      unidad: "dwes-UD03",
      limit: 5,
    });
    expect(conModulo.some((h) => h.path === "DWES/UD03.md")).toBe(true);

    // …y un "UD03" suelto ya no casaría con esta fila de otro módulo.
    const sinCalificar = await d1.search({
      terminos: ["valida"],
      unidad: "UD03",
      limit: 5,
    });
    expect(sinCalificar.some((h) => h.path === "DWES/UD03.md")).toBe(false);
  });
});

describe("clasificador (por extensión, nunca por carpeta)", () => {
  test("ignora build y dependencias, sea cual sea el nombre de la carpeta", () => {
    expect(classifyFile("r", "src/bin/Debug/App.dll")).toBe("ignore");
    expect(classifyFile("r", "cualquier/carpeta/node_modules/x.js")).toBe("ignore");
    expect(classifyFile("r", ".DS_Store")).toBe("ignore");
  });

  test("reconoce prosa, código y binarios", () => {
    expect(classifyFile("r", "doc/apunte.md")).toBe("prose");
    expect(classifyFile("r", "soluciones/Ejemplo.cs")).toBe("code");
    expect(classifyFile("r", "practicas/Codigo.java")).toBe("code");
    expect(classifyFile("r", "imagenes/foto.png")).toBe("binary");
  });

  test("el repo de presentaciones se trata como transparencias", () => {
    expect(
      classifyFile("joseluisgs/slidev-presentaciones-2026-2027", "DWES/UD03.md"),
    ).toBe("slides");
  });
});

describe("extractores", () => {
  test("markdown: trocea por títulos y coge el título del documento", () => {
    const res = extractMarkdown(APUNTE);
    expect(res.titulo).toBe("Título");
    expect(res.trozos).toHaveLength(2);
    expect(res.trozos[0].titulo).toBe("Validación");
  });

  test("slidev: quita frontmatter y etiquetas, conserva el texto", () => {
    const res = extractSlidev(DIAPOSITIVA);
    expect(res.trozos.length).toBeGreaterThan(0);
    const texto = res.trozos.map((t) => t.texto).join(" ");
    expect(texto).toContain("Valida en el servidor");
    expect(texto).not.toContain("<TipBox");
    expect(texto).not.toContain("theme:");
  });

  test("código: extrae símbolos, comentarios y ruta; no el cuerpo", () => {
    const res = extractCode(CODIGO, "soluciones/patrones/PagoContext.cs");
    const texto = res[0].texto;
    expect(texto).toContain("PagoContext");
    expect(texto).toContain("Ejecutar");
    expect(texto).toContain("patrón Strategy");
    expect(texto).toContain("soluciones patrones pagocontext");
    expect(texto).not.toContain("public class PagoContext {");
  });
});

describe("purga de fuentes dadas de baja", () => {
  test("borra el índice de un repo que ya no es fuente y conserva los vivos", async () => {
    const vivo = "joseluisgs/repo-vivo";
    const muerto = "joseluisgs/repo-eliminado";

    // Estado conocido: además de los dos de este test, se limpia el árbol
    // del repo de los tests anteriores (sus docs ya los quita el beforeEach).
    for (const repo of [vivo, muerto, FUENTE.repo]) {
      await d1.deleteDocs(repo);
      await d1.deleteTree(repo);
    }

    for (const repo of [vivo, muerto]) {
      await d1.upsertTree(repo, { path: "apunte.md", sha: "1", kind: "prose" });
      await d1.replaceDocs(repo, "apunte.md", [
        {
          unidad: "dwes-UD01",
          tipo: "notes",
          titulo: "Apunte",
          seq: 0,
          texto: "contenido de prueba que debe sobrevivir solo en el vivo",
        },
      ]);
    }

    const fuentes: Source[] = [
      {
        id: "vivo-01",
        kind: "notes",
        course: "2DAW",
        name: "Repo vivo",
        repo: vivo,
        url: `https://github.com/${vivo}`,
        units: ["dwes-UD01"],
      },
    ];

    const purgados = await purgarFuentesDadasDeBaja(fuentes);
    expect(purgados).toBe(1);

    const indexados = await d1.listReposIndexados();
    expect(indexados).toContain(vivo);
    expect(indexados).not.toContain(muerto);

    // El material muerto ya no aparece en search; el vivo sigue ahí.
    const hits = await d1.search({ terminos: ["contenido"], limit: 10 });
    expect(hits.map((h) => h.repo)).toEqual([vivo]);
  });

  test("un repo que sigue en la lista de fuentes no se toca", async () => {
    // El guardia de "lista vacía no se purga nada" vive en reindexOne; aquí
    // se comprueba el contrato de la función: solo borra lo que NO esté en
    // la lista de fuentes viva.
    const repo = "joseluisgs/repo-que-sigue";
    // Estado conocido: también se limpia lo que dejó el test anterior.
    for (const r of [repo, "joseluisgs/repo-vivo", "joseluisgs/repo-eliminado", FUENTE.repo]) {
      await d1.deleteDocs(r);
      await d1.deleteTree(r);
    }
    await d1.upsertTree(repo, { path: "a.md", sha: "1", kind: "prose" });

    // Lista con el repo: no se toca.
    const purgados = await purgarFuentesDadasDeBaja([
      { id: "sigue-01", kind: "notes", course: "2DAW", name: "Sigue", repo, url: `https://github.com/${repo}` },
    ]);
    expect(purgados).toBe(0);
    expect(await d1.listReposIndexados()).toContain(repo);

    await d1.deleteDocs(repo);
    await d1.deleteTree(repo);
  });
});
