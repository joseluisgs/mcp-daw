import { beforeAll, describe, expect, test } from "vitest";
import { env } from "cloudflare:workers";
import { d1 } from "../src/infra/d1";
import { asegurarEsquema } from "./asegurar-esquema";

// Verifica la 4a: esquema aplicado y adaptador de la verdad funcionando,
// incluido el FTS5 (que es de lo que depende `search` en el paso 4d).

beforeAll(asegurarEsquema);

describe("esquema D1", () => {
  test("las tablas del diseño existen, con FTS5 incluido", async () => {
    const res = await env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type IN ('table', 'view')",
    ).all<{ name: string }>();
    const nombres = res.results.map((r) => r.name);

    for (const tabla of ["meta", "trees", "docs", "docs_fts", "updates"]) {
      expect(nombres).toContain(tabla);
    }
  });

  test("meta: guardar y leer", async () => {
    await d1.setMeta("prueba", "hola");
    expect(await d1.getMeta("prueba")).toBe("hola");
    await d1.setMeta("prueba", "adios");
    expect(await d1.getMeta("prueba")).toBe("adios");
    expect(await d1.getMeta("no-existe")).toBeNull();
  });

  test("trees: replaceTree sustituye el árbol entero de un repo", async () => {
    await d1.replaceTree("profe/repo-uno", [
      { path: "a.md", sha: "1", kind: "notes" },
      { path: "b.md", sha: "2", kind: "notes" },
    ]);
    await d1.replaceTree("profe/repo-uno", [{ path: "a.md", sha: "3", kind: "notes" }]);

    const arbol = await d1.listTrees("profe/repo-uno");
    expect(arbol).toHaveLength(1);
    expect(arbol[0].sha).toBe("3");
  });
});

describe("docs + FTS5", () => {
  test("indexa, busca sin importar acentos y filtra por unidad", async () => {
    await d1.replaceDocs("profe/repo-dos", "ud01.md", [
      {
        unidad: "dwes-UD01",
        tipo: "notes",
        titulo: "Validación",
        seq: 0,
        texto: "El servidor debe validar el formulario antes de procesarlo",
      },
    ]);
    await d1.replaceDocs("profe/repo-dos", "ud02.md", [
      {
        unidad: "dwes-UD02",
        tipo: "notes",
        titulo: "JWT",
        seq: 0,
        texto: "Token firmado con cabecera carga y firma",
      },
    ]);

    // Sin acentos en la consulta → sigue encontrando "Validación".
    const hits = await d1.search({ terminos: ["validacion"], limit: 10 });
    expect(hits.some((h) => h.path === "ud01.md")).toBe(true);

    // Filtro por unidad: la regla de seguridad aplicada en SQL (el valor
    // va calificado, como lo escribe el índice).
    const soloUd02 = await d1.search({
      terminos: ["validacion", "token"],
      unidad: "dwes-UD02",
      limit: 10,
    });
    expect(soloUd02.every((h) => h.path === "ud02.md")).toBe(true);
    expect(soloUd02.length).toBeGreaterThan(0);
  });

  test("sustituir un fichero sin contenido lo borra también del índice", async () => {
    await d1.replaceDocs("profe/repo-tres", "borrar.md", [
      {
        unidad: "dwes-UD01",
        tipo: "notes",
        titulo: "Temp",
        seq: 0,
        texto: "palabraexoticauuuna para buscar",
      },
    ]);
    expect(
      (await d1.search({ terminos: ["palabraexoticauuuna"], limit: 5 })).length,
    ).toBe(1);

    await d1.replaceDocs("profe/repo-tres", "borrar.md", []);
    expect(
      (await d1.search({ terminos: ["palabraexoticauuuna"], limit: 5 })).length,
    ).toBe(0);
  });

  test("una consulta vacía o de términos raros no rompe nada", async () => {
    expect(await d1.search({ terminos: [], limit: 5 })).toEqual([]);
    // Comillas y comodines del usuario: se van entre comillas, sin errores.
    expect(
      await d1.search({ terminos: ['"comillas" * y (paréntesis)'], limit: 5 }),
    ).toEqual([]);
  });
});
