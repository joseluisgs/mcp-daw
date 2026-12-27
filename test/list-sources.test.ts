import { describe, expect, test } from "vitest";
import { listSources } from "../src/tools/list-sources";
import { ACADEMIC_YEAR, SOURCES, UD_REPO_PATTERN } from "../src/sources";

// Estos tests blindan las decisiones del profesor: si alguien añade una fuente
// fuera de lista o cambia el año académico sin darse cuenta, aquí se rompe.

describe("listSources", () => {
  test("sin filtros devuelve las 13 fuentes del curso vigente", () => {
    const result = listSources();
    expect(result.academicYear).toBe(ACADEMIC_YEAR);
    expect(result.sources).toHaveLength(13);
  });

  test("filtra por tipo", () => {
    expect(listSources({ kind: "guide" }).sources).toHaveLength(1);
    expect(listSources({ kind: "notes" }).sources).toHaveLength(5);
    expect(listSources({ kind: "slides" }).sources).toHaveLength(1);
    expect(listSources({ kind: "project" }).sources).toHaveLength(6);
  });

  test("un curso que no existe devuelve vacío, no un error", () => {
    expect(listSources({ course: "1DAW" }).sources).toHaveLength(0);
  });

  test("solo se expone el curso declarado", () => {
    const courses = new Set(listSources().sources.map((s) => s.course));
    expect([...courses]).toEqual(["2DAW"]);
  });
});

describe("restricciones del profesor", () => {
  test("no hay fuentes fuera de la lista blanca (ids únicos y del owner)", () => {
    const ids = SOURCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const source of SOURCES) {
      expect(source.repo.startsWith("joseluisgs/")).toBe(true);
    }
  });

  test("el proyecto avanzado de RabbitMQ queda excluido", () => {
    const repos = SOURCES.map((s) => s.repo).join("\n");
    expect(repos).not.toContain("RabbitMQ");
  });

  test("las guías y unidades siguen el patrón de nombre del módulo", () => {
    const modulos = SOURCES.filter((s) => s.kind === "guide" || s.kind === "notes");
    expect(modulos).toHaveLength(6);
    for (const source of modulos) {
      expect(UD_REPO_PATTERN.test(source.repo)).toBe(true);
    }
  });

  test("la presentación apunta a la carpeta del módulo DWES", () => {
    const slides = listSources({ kind: "slides" }).sources[0];
    expect(slides.path).toBe("DWES");
    expect(slides.repo).toBe("joseluisgs/slidev-presentaciones-2026-2027");
  });

  test("el proyecto de la tienda API sirve a dos unidades (UD02 y UD04)", () => {
    const tiendaApi = SOURCES.find((s) => s.id === "tienda-api");
    expect(tiendaApi?.units).toEqual(["UD02", "UD04"]);
  });

  test("la UD01 no tiene proyecto asignado (no tiene proyecto integrador)", () => {
    const proyectosUd01 = SOURCES.filter(
      (s) => s.kind === "project" && s.units?.includes("UD01"),
    );
    expect(proyectosUd01).toHaveLength(0);
  });
});
