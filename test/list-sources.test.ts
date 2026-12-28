import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { env } from "cloudflare:workers";
import { listSources } from "../src/services/discovery";
import { MODULES, udRepoPattern } from "../src/sources";
import { mockearDescubrimiento, sembrarFuentes } from "./fixtures";

// Estos tests blindan las decisiones del profesor: si alguien intenta meter
// una fuente fuera del patrón o cambiar el año sin darse cuenta, se rompe aquí.

// listSources cachea el resultado, así que cada test empieza con KV limpio y
// la lista sembrada o el mock instalado según lo que quiera comprobar.
beforeEach(async () => {
  const lista = await env.CACHE.list();
  await Promise.all(lista.keys.map((k) => env.CACHE.delete(k.name)));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("listSources (autodescubrimiento)", () => {
  test("descubre guías, unidades, transparencias y proyectos de README", async () => {
    mockearDescubrimiento();

    const result = await listSources();
    expect(result.sources.length).toBeGreaterThan(0);

    // Guías y unidades por módulo (según lo que exista, no según un número fijo).
    expect(result.sources.filter((s) => s.kind === "guide")).toHaveLength(3);
    expect(result.sources.filter((s) => s.kind === "notes")).toHaveLength(10);

    // Transparencias: una carpeta por módulo dentro del repo de Slidev.
    const slides = result.sources.filter((s) => s.kind === "slides");
    expect(slides.map((s) => s.path).sort()).toEqual(["DWES", "EDS", "PROG"]);

    // Proyectos: salen de las secciones «Proyecto integrador» de los README.
    const proyectos = result.sources.filter((s) => s.kind === "project");
    expect(proyectos.map((p) => p.id).sort()).toEqual([
      "tiendadawapi-netcore",
      "tiendadawweb-netcore",
    ]);
    // El mismo proyecto enlazado por dos unidades acumula ambas, ya
    // calificadas con su módulo (UD02 y UD04 de DWES).
    expect(proyectos.find((p) => p.id === "tiendadawapi-netcore")?.units).toEqual([
      "dwes-UD02",
      "dwes-UD04",
    ]);
  });

  test("los repos que no cumplen patrón no existen para el servidor", async () => {
    mockearDescubrimiento();
    const { sources } = await listSources();
    const repos = sources.map((s) => s.repo);
    expect(repos).not.toContain("joseluisgs/git-tutorial");
    expect(repos).not.toContain("joseluisgs/PullRequestEntornos1DAW-2026-2027");
  });

  test("los enlaces a repos de otros autores no se convierten en fuentes", async () => {
    mockearDescubrimiento();
    const { sources } = await listSources();
    expect(sources.some((s) => s.repo.includes("ejemplo.com"))).toBe(false);
  });

  test("el material de cursos anteriores no se descubre", async () => {
    // Existe Programacion-06-2025-2026 en GitHub, pero el patrón es del año
    // vigente: no se promete material de otro curso (ni de uno inexistente).
    mockearDescubrimiento();
    const { sources } = await listSources();
    expect(sources.some((s) => s.repo.includes("2025-2026"))).toBe(false);
    expect(sources.some((s) => s.id === "prog-06")).toBe(false);
  });

  test("un proyecto enlazado pero ya borrado no se lista", async () => {
    // El README de UD02 enlaza ProyectoBorrado, pero ese repo ya no existe
    // en la lista del owner: no se expone una fuente muerta.
    mockearDescubrimiento();
    const { sources } = await listSources();
    expect(sources.some((s) => s.repo.includes("ProyectoBorrado"))).toBe(false);
  });

  test("filtra por curso y por tipo", async () => {
    await sembrarFuentes();

    expect((await listSources({ course: "1DAW" })).sources.every((s) => s.course === "1DAW")).toBe(true);
    expect((await listSources({ course: "3ESO" })).sources).toHaveLength(0);
    expect((await listSources({ kind: "guide" })).sources).toHaveLength(3);
    expect((await listSources({ kind: "notes" })).sources).toHaveLength(10);
  });
});

describe("restricciones del profesor", () => {
  beforeEach(async () => {
    await sembrarFuentes();
  });

  test("ids únicos y todas las fuentes del owner", () => {
    // sembrarFuentes ya puso la lista; se vuelve a leer de la caché.
    return listSources().then(({ sources }) => {
      const ids = sources.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const source of sources) {
        expect(source.repo.startsWith("joseluisgs/")).toBe(true);
      }
    });
  });

  test("el proyecto avanzado de RabbitMQ queda excluido", async () => {
    const { sources } = await listSources();
    const repos = sources.map((s) => s.repo).join("\n");
    expect(repos).not.toContain("RabbitMQ");
  });

  test("las guías y unidades siguen el patrón de nombre de su módulo", async () => {
    const { sources } = await listSources();
    const modulos = sources.filter((s) => s.kind === "guide" || s.kind === "notes");
    expect(modulos.length).toBeGreaterThan(0);
    for (const source of modulos) {
      // El id lleva el código del módulo ("dwes-03"): con él se recupera el
      // patrón de nombre propio de ese módulo, no un patrón global único.
      const modulo = MODULES.find((m) => source.id.startsWith(`${m.id}-`));
      expect(modulo, `fuente sin módulo: ${source.id}`).toBeDefined();
      expect(udRepoPattern(modulo!).test(source.repo)).toBe(true);
    }
  });

  test("la presentación apunta a la carpeta del módulo", async () => {
    const { sources } = await listSources({ kind: "slides" });
    const slidesDwes = sources.find((s) => s.id === "slides-dwes");
    expect(slidesDwes?.path).toBe("DWES");
    expect(slidesDwes?.repo).toBe("joseluisgs/slidev-presentaciones-2026-2027");
  });

  test("la UD01 no tiene proyecto asignado (no tiene proyecto integrador)", async () => {
    const { sources } = await listSources();
    const proyectosUd01 = sources.filter(
      (s) => s.kind === "project" && s.units?.includes("dwes-UD01"),
    );
    expect(proyectosUd01).toHaveLength(0);
  });
});
