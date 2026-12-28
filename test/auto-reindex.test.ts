import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { env } from "cloudflare:workers";
import { d1 } from "../src/infra/d1";
import {
  atenderPeticionReindex,
  autoReindexSiCaducado,
  REINDEX_CADUCIDAD_MS,
} from "../src/services/indexer";
import { asegurarEsquema } from "./asegurar-esquema";
import { sembrarFuentes } from "./fixtures";

beforeAll(asegurarEsquema);

// KV comparte estado entre tests del archivo: se limpia a mano para que el
// freno de una prueba no enmascare la siguiente.
beforeEach(async () => {
  const lista = await env.CACHE.list();
  await Promise.all(lista.keys.map((k) => env.CACHE.delete(k.name)));
  await sembrarFuentes();
  // Marca fresca por defecto; cada test la pone como necesite.
  await d1.setMeta("reindex:ultimo", new Date().toISOString());
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Red mínima para que reindexOne complete una pasada sin tocar GitHub:
 * metadatos del repo y un árbol vacío (no hay nada que descargar).
 */
function mockearRed() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("api.github.com/repos/")) {
      return Response.json({ default_branch: "main" });
    }
    if (url.includes("/git/trees/")) return Response.json({ tree: [] });
    throw new Error(`URL no soportada en test: ${url}`);
  });
}

describe("auto-reindexado bajo demanda", () => {
  test("marca fresca: no reindexa ni toca la red", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
      throw new Error("no debería haber red: la marca está fresca");
    });

    const decision = await autoReindexSiCaducado();

    expect(decision).toBe("fresco");
    expect(spy).not.toHaveBeenCalled();
  });

  test("marca caducada (X = 24 h): lanza una pasada y renueva la marca", async () => {
    const vieja = new Date(Date.now() - REINDEX_CADUCIDAD_MS - 60_000).toISOString();
    await d1.setMeta("reindex:ultimo", vieja);
    const spy = mockearRed();

    const decision = await autoReindexSiCaducado();

    expect(decision).toBe("reindexado");
    expect(spy).toHaveBeenCalled(); // sí fue a GitHub a comparar huellas
    const marca = await d1.getMeta("reindex:ultimo");
    expect(marca).not.toBe(vieja);
  });

  test("sin marca (despliegue nuevo): también reindexa", async () => {
    await d1.setMeta("reindex:ultimo", "");
    mockearRed();

    const decision = await autoReindexSiCaducado();

    expect(decision).toBe("reindexado");
    expect(await d1.getMeta("reindex:ultimo")).toBeTruthy();
  });

  test("freno Y (5 min): una ráfaga dispara una sola pasada", async () => {
    await d1.setMeta(
      "reindex:ultimo",
      new Date(Date.now() - REINDEX_CADUCIDAD_MS - 60_000).toISOString(),
    );
    const spy = mockearRed();

    expect(await autoReindexSiCaducado()).toBe("reindexado");
    const trasPrimera = spy.mock.calls.length;

    // Mismo estado de caducidad, pero dentro de la ventana: no repite.
    expect(await autoReindexSiCaducado()).toBe("throttled");
    expect(await autoReindexSiCaducado()).toBe("throttled");
    expect(spy.mock.calls.length).toBe(trasPrimera);
  });
});

describe("POST /reindex", () => {
  test("sin secreto configurado: 503 y no se exponde nada", async () => {
    const res = await atenderPeticionReindex(
      new Request("https://example/reindex", { method: "POST" }),
      undefined,
    );
    expect(res.status).toBe(503);
    const cuerpo = (await res.json()) as { ok: boolean };
    expect(cuerpo.ok).toBe(false);
  });

  test("token incorrecto: 401 sin llegar a reindexar", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
      throw new Error("no debería haber red: la autorización falla antes");
    });

    const res = await atenderPeticionReindex(
      new Request("https://example/reindex", {
        method: "POST",
        headers: { authorization: "Bearer otro" },
      }),
      "secreto",
    );

    expect(res.status).toBe(401);
    expect(spy).not.toHaveBeenCalled();
  });

  test("token correcto: una pasada y devuelve las fuentes para el bucle de CI", async () => {
    mockearRed();

    const res = await atenderPeticionReindex(
      new Request("https://example/reindex", {
        method: "POST",
        headers: { authorization: "Bearer secreto" },
      }),
      "secreto",
    );

    expect(res.status).toBe(200);
    const cuerpo = (await res.json()) as {
      ok: boolean;
      pendientes: number;
      fuentes: number;
    };
    expect(cuerpo.ok).toBe(true);
    expect(typeof cuerpo.pendientes).toBe("number");
    // Es lo que al bucle de GitHub Actions le dice cuándo parar
    // (pendientes === 0 durante "fuentes" pasadas = índice al día).
    expect(cuerpo.fuentes).toBeGreaterThan(0);
  });

  test("un fallo interno vuelve como JSON de error, nunca como página HTML", async () => {
    // Regresión del incidente real: una excepción sin capturar se convertía
    // en la página HTML de Cloudflare y el bucle de CI no podía leerla.
    // Se reproduce vaciando la caché de fuentes y cayendo la red: listSources
    // revienta y el endpoint DEBE responder JSON con ok: false.
    const lista = await env.CACHE.list();
    await Promise.all(lista.keys.map((k) => env.CACHE.delete(k.name)));
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
      throw new Error("GitHub caído");
    });

    const res = await atenderPeticionReindex(
      new Request("https://example/reindex", {
        method: "POST",
        headers: { authorization: "Bearer secreto" },
      }),
      "secreto",
    );

    expect(res.status).toBe(500);
    expect(res.headers.get("content-type")).toContain("json");
    const cuerpo = (await res.json()) as { ok: boolean; error: string };
    expect(cuerpo.ok).toBe(false);
    expect(cuerpo.error).toContain("GitHub caído");
  });

  test("un repo que falla se devuelve como error, no como pasada limpia", async () => {
    // Regresión: el fallo de un repo (p. ej. límite diario de D1) devolvía
    // ceros, y el bucle contaba esa pasada como «sin pendientes» — un fallo
    // disfrazado de éxito.
    vi.spyOn(globalThis, "fetch").mockImplementation(
      async () => new Response("boom", { status: 500 }),
    );

    const res = await atenderPeticionReindex(
      new Request("https://example/reindex", {
        method: "POST",
        headers: { authorization: "Bearer secreto" },
      }),
      "secreto",
    );

    expect(res.status).toBe(500);
    const cuerpo = (await res.json()) as { ok: boolean; error: string };
    expect(cuerpo.ok).toBe(false);
    expect(cuerpo.error).toContain("fallido");
  });
});
