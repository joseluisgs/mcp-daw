import { beforeEach, afterEach, describe, expect, test, vi } from "vitest";
import { env } from "cloudflare:workers";
import { readFile } from "../src/services/read";
import { sembrarFuentes } from "./fixtures";

// Se mockea globalThis.fetch (el método recomendado por el plugin actual):
// los tests no tocan la red de verdad y se puede contar cuántas veces se usa
// para demostrar que la caché cachea.

// El plugin comparte la KV entre tests del mismo archivo, así que se limpia la
// caché a mano: si no, un test "hereda" las claves del anterior y el de
// cache-aside no llegaría ni a tocar la red en su primera lectura.
beforeEach(async () => {
  const list = await env.CACHE.list();
  await Promise.all(list.keys.map((k) => env.CACHE.delete(k.name)));
  // El source_id se valida contra las fuentes descubiertas: se siembra la
  // lista para no depender de la red.
  await sembrarFuentes();
});

const FILE_INFO = {
  type: "file",
  sha: "abc123",
  html_url: "https://github.com/joseluisgs/repo-falso/blob/main/apunte.md",
  download_url:
    "https://raw.githubusercontent.com/joseluisgs/repo-falso/main/apunte.md",
  size: 100,
};

const CONTENIDO = "línea 1\nlínea 2\nlínea 3\nlínea 4\nlínea 5";

function instalarFetchMock(contenido = CONTENIDO) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("api.github.com")) {
      return Response.json(FILE_INFO);
    }
    if (url.includes("raw.githubusercontent.com")) {
      return new Response(contenido);
    }
    throw new Error(`Petición no soportada en el test: ${url}`);
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("readFile", () => {
  test("devuelve el contenido literal con metadatos de citación", async () => {
    instalarFetchMock();
    const result = await readFile({ sourceId: "dwes-01", path: "apunte.md" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.content).toBe(CONTENIDO);
    expect(result.repo).toBe(
      "joseluisgs/DesarrolloWebEntornosServidor-01-2026-2027",
    );
    expect(result.path).toBe("apunte.md");
    expect(result.url).toContain("github.com");
    expect(result.sha).toBe("abc123");
    expect(result.truncated).toBe(false);
  });

  test("recorta por líneas con offset y limit, y avisa con nextOffset", async () => {
    instalarFetchMock();
    const result = await readFile({
      sourceId: "dwes-01",
      path: "apunte.md",
      offset: 1,
      limit: 2,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.content).toBe("línea 2\nlínea 3");
    expect(result.truncated).toBe(true);
    expect(result.nextOffset).toBe(3);
    expect(result.totalLines).toBe(5);
  });

  test("cache-aside: la segunda lectura no vuelve a tocar la red", async () => {
    const spy = instalarFetchMock();

    const primera = await readFile({ sourceId: "dwes-01", path: "apunte.md" });
    expect(primera.ok).toBe(true);
    const llamadasTrasPrimera = spy.mock.calls.length;
    expect(llamadasTrasPrimera).toBe(2); // metadatos + contenido

    const segunda = await readFile({ sourceId: "dwes-01", path: "apunte.md" });
    expect(segunda.ok).toBe(true);
    if (segunda.ok && primera.ok) {
      expect(segunda.content).toBe(primera.content);
    }
    // Ni una llamada más: todo salió de la caché (clave por SHA).
    expect(spy.mock.calls.length).toBe(llamadasTrasPrimera);
  });

  test("rechaza ficheros binarios sin tocar la red", async () => {
    const spy = instalarFetchMock();
    const result = await readFile({
      sourceId: "dwes-01",
      path: "presentaciones/UD01-claro.pdf",
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("binario");
    expect(spy).not.toHaveBeenCalled();
  });

  test("source_id desconocido avisa para que use list_sources", async () => {
    const spy = instalarFetchMock();
    const result = await readFile({ sourceId: "no-existe", path: "x.md" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("list_sources");
    expect(spy).not.toHaveBeenCalled();
  });

  test("ruta con .. se rechaza (no puede salirse del repo)", async () => {
    const spy = instalarFetchMock();
    const result = await readFile({
      sourceId: "dwes-01",
      path: "../../secreto.md",
    });

    expect(result.ok).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  test("fichero inexistente devuelve error claro con la ruta real", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      Response.json({}, { status: 404 }),
    );

    const result = await readFile({ sourceId: "dwes-01", path: "nada.md" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("list_documents");
  });
});
