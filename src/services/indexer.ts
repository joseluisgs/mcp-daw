// IndexerService: orquesta el reindexado incremental (capa 3).
// Reglas de diseño:
//  - UN repo por invocación: el plan gratuito limita las subpeticiones por
//    petición; así cada pasada es barata y nunca se queda a medias sin avisar.
//  - Presupuesto de ficheros por pasada: si quedan pendientes, el cursor NO
//    avanza (se termina el repo) salvo que no haya progreso (para no atascarse
//    con un fichero imposible).
//  - La caché (KV) no se toca aquí: el contenido viejo se auto-invalida por
//    SHA; solo se tiran las claves de README/árbol cuando procede (paso 6).
import { listSources } from "./discovery";
import type { Source } from "../sources";
import { d1, type DocInput, type TreeEntry } from "../infra/d1";
import { cacheGetText, cachePutText, cacheKeys, ttls } from "../infra/cache";
import {
  fetchRawFile,
  fetchRepoMeta,
  fetchTreeBlobs,
} from "../infra/github";
import { toScanEntries } from "../indexer/scanner";
import { extractMarkdown } from "../indexer/extract/markdown";
import { extractSlidev } from "../indexer/extract/slidev";
import { extractCode } from "../indexer/extract/code";

/**
 * Ficheros con descarga por pasada. El límite REAL es el de **CPU del plan
 * gratuito (10 ms por petición)**: con20, los lotes pesados lo superaban
 * (correo de Cloudflare del 29-12-2026: «100+ veces en24 horas» — la
 * tormenta de construcción del índice). Con8, una pasada queda holgada.
 * Si algún día vuelve a apretar, bajar más: las pasadas son baratas (casi
 * no escriben si nada cambió), lo caro es pasarse del límite.
 */
export const FILES_PER_RUN = 8;

const META_CURSOR = "reindex:cursor";
const META_ULTIMO = "reindex:ultimo";

export interface ReindexResult {
  repo: string;
  procesados: number;
  pendientes: number;
  borrados: number;
  /**
   * Presente cuando el repo falló (límite diario de D1, GitHub caído…).
   * El cron lo ignora y sigue girando; el endpoint lo devuelve como error
   * para que el bucle de CI no confunda un fallo con «pasada limpia».
   */
  fallo?: string;
}

/**
 * Purga del índice los repos que ya no son fuente: repo borrado o renombrado,
 * módulo fuera de fuentes.json… Sin esto, su material seguiría saliendo en
 * `search` para siempre, sin `source_id` y sin forma de leerlo.
 *
 * Se ejecuta en cada pasada del cron: una consulta barata y como mucho unos
 * borrados. No se registran novedades en `list_updates`: es mantenimiento,
 * no contenido nuevo.
 *
 * @returns número de repos purgados
 */
export async function purgarFuentesDadasDeBaja(
  sources: Source[],
): Promise<number> {
  const vivos = new Set(sources.map((s) => s.repo));
  const indexados = await d1.listReposIndexados();
  let purgados = 0;
  for (const repo of indexados) {
    if (vivos.has(repo)) continue;
    await d1.deleteDocs(repo);
    await d1.deleteTree(repo);
    purgados++;
  }
  return purgados;
}

/** Reindexa UN repo (el que toque según el cursor rotatorio) y devuelve el resultado. */
export async function reindexOne(): Promise<ReindexResult | null> {
  // La lista de fuentes es la descubierta: el cursor rota sobre lo que
  // existe hoy, no sobre un inventario fijo.
  const { sources } = await listSources();
  if (sources.length === 0) return null;

  // Índice sin material huérfano: lo que dejó de ser fuente (repo borrado o
  // renombrado, módulo fuera de fuentes.json) se purga en cada pasada. Va
  // después del guardia de lista vacía a propósito: una config vacía o mal
  // resuelta no debe barrer el índice entero.
  await purgarFuentesDadasDeBaja(sources);

  const cursor = Number((await d1.getMeta(META_CURSOR)) ?? "0");
  const source = sources[cursor % sources.length];

  let resultado: ReindexResult;
  try {
    resultado = await reindexRepo(source);
  } catch (error) {
    // Un repo que falla (límite diario de D1, rate limit, borrado, privado)
    // no debe tumbar el resto del ciclo: se avanza y se probará en la
    // siguiente pasada. El fallo viaja en el resultado para que quien lo
    // consuma (el endpoint) pueda distinguirlo de un repo sin cambios.
    resultado = {
      repo: source.repo,
      procesados: 0,
      pendientes: 0,
      borrados: 0,
      fallo: String(error instanceof Error ? error.message : error),
    };
    console.error(`reindex fallido en ${source.repo}:`, String(error));
  }

  // Si quedaron ficheros pendientes y hubo progreso, se repite con el mismo
  // repo en la siguiente pasada; si no hubo progreso, para no atascarse.
  const repetir = resultado.pendientes > 0 && resultado.procesados > 0;
  // Las marcas se guardan con su propio try: con el límite diario de D1
  // agotado, un fallo aquí no debe convertir la respuesta en un 500 con
  // página HTML — el resultado ya lleva su `fallo` si el repo falló.
  try {
    if (!repetir) {
      await d1.setMeta(META_CURSOR, String((cursor + 1) % sources.length));
    }
    await d1.setMeta(META_ULTIMO, new Date().toISOString());
  } catch (error) {
    console.error("no se pudieron guardar las marcas del reindexado:", String(error));
  }

  // Una línea por pasada: en los logs de Cloudflare es la única forma de
  // saber qué está haciendo el cron (y aquí, de saber cuándo termina un
  // reindexado completo). El "fuente i/N" da el punto de la ronda.
  console.log(
    `[reindex] ${resultado.repo}: ${resultado.procesados} procesados, ` +
      `${resultado.pendientes} pendientes, ${resultado.borrados} borrados ` +
      `(fuente ${cursor % sources.length + 1}/${sources.length})`,
  );
  return resultado;
}

export async function reindexRepo(source: Source): Promise<ReindexResult> {
  const meta = await fetchRepoMeta(source.repo);
  const { blobs } = await fetchTreeBlobs(source.repo, meta.defaultBranch);
  const entradas = toScanEntries(source.repo, blobs);
  const previas = await d1.listTrees(source.repo);

  const previoPorPath = new Map(previas.map((e) => [e.path, e]));
  const nuevoPorPath = new Map(entradas.map((e) => [e.path, e]));

  // 1) Borrados: estaban y ya no → purga total de su contenido.
  let borrados = 0;
  for (const previa of previas) {
    if (!nuevoPorPath.has(previa.path)) {
      await d1.deleteDocsFile(source.repo, previa.path);
      await d1.deleteTreeEntry(source.repo, previa.path);
      await d1.recordUpdate(source.repo, previa.path, "deleted");
      borrados++;
    }
  }

  // 2) Nuevos o cambiados (SHA distinto): lo único que se descarga.
  const cambiados = entradas.filter((e) => {
    const previa = previoPorPath.get(e.path);
    return !previa || previa.sha !== e.sha;
  });

  let procesados = 0;
  let pendientes = 0;

  for (const entrada of cambiados) {
    const esNuevo = !previoPorPath.has(entrada.path);

    // Los binarios solo se registran: ni se descargan ni se indexan.
    if (entrada.kind === "binary") {
      await d1.upsertTree(source.repo, entrada);
      await d1.recordUpdate(
        source.repo,
        entrada.path,
        esNuevo ? "added" : "modified",
      );
      continue;
    }

    if (procesados >= FILES_PER_RUN) {
      pendientes++;
      continue;
    }

    const contenido = await fetchRawFile(
      source.repo,
      meta.defaultBranch,
      entrada.path,
    );
    if (contenido === null) {
      // Borrado entre medias: lo deja para la próxima pasada.
      pendientes++;
      continue;
    }

    const trozos = extraer(source, entrada.path, entrada.kind, contenido);
    await d1.replaceDocs(source.repo, entrada.path, trozos);
    await d1.upsertTree(source.repo, entrada);
    await d1.recordUpdate(
      source.repo,
      entrada.path,
      esNuevo ? "added" : "modified",
    );
    procesados++;
  }

  return { repo: source.repo, procesados, pendientes, borrados };
}

/** Segrega el contenido en trozos de D1 según el tipo de fichero. */
function extraer(
  source: Source,
  path: string,
  kind: string,
  contenido: string,
): DocInput[] {
  const tipo = source.kind;

  const base =
    kind === "slides"
      ? extractSlidev(contenido)
      : kind === "code"
        ? { titulo: null, trozos: extractCode(contenido, path) }
        : extractMarkdown(contenido);

  return base.trozos
    .filter((t) => t.texto.trim())
    .map((t, i) => ({
      // Un proyecto puede servir a varias unidades: se guarda la lista
      // separada por comas y `search` la filtra como elemento exacto.
      unidad: unidadDe(source, path),
      tipo,
      titulo: t.titulo ?? base.titulo,
      seq: i,
      texto: t.texto,
    }));
}

function unidadDe(source: Source, path: string): string | null {
  // En el repo de presentaciones el nombre del fichero lleva la unidad
  // (UD01-1.md, UD03.md…); en el resto manda la unidad de la fuente.
  if (source.kind === "slides") {
    const coincidencia = path.match(/UD\d{2}/i);
    if (!coincidencia) return null;
    // La carpeta es el código del módulo (DWES → dwes), así que la
    // transparencia se guarda calificada igual que el resto del material:
    // "dwes-UD03", nunca un "UD03" suelto que casaría con otros módulos.
    const modulo = (source.path ?? source.id.replace(/^slides-/, "")).toLowerCase();
    return `${modulo}-${coincidencia[0].toUpperCase()}`;
  }
  return source.units?.join(",") ?? null;
}

// --- auto-reindexado bajo demanda (arquitectura §7.1) ----------------------

/**
 * Caducidad del índice (X = 24 h). En condiciones normales el cron horario
 * mantiene `reindex:ultimo` fresca y esto jamás se activa: es la red de
 * seguridad por si el cron se para, no el motor del reindexado.
 */
export const REINDEX_CADUCIDAD_MS = 24 * 60 * 60 * 1000;

/**
 * Si el índice está caducado cuando llega una petición, lanza UNA pasada en
 * segundo plano (el llamante la encola con `waitUntil`: la respuesta del
 * usuario no espera).
 *
 * Freno Y (5 min): solo se comprueba la marca cuando la ventana está libre;
 * una ráfaga de peticiones dispara como mucho una pasada. Si KV falla se
 * falla abierto (se sigue comprobando la marca): la caché nunca puede
 * impedir que el índice se repare.
 *
 * @returns qué decidió — para tests y diagnóstico
 */
export async function autoReindexSiCaducado(): Promise<
  "throttled" | "fresco" | "reindexado" | "error"
> {
  try {
    if (await cacheGetText(cacheKeys.autoReindex)) return "throttled";

    const marca = await d1.getMeta(META_ULTIMO);
    const edad = Date.parse(marca ?? "");
    const caducado =
      !marca || Number.isNaN(edad) || Date.now() - edad > REINDEX_CADUCIDAD_MS;
    if (!caducado) return "fresco";

    // El freno se pone ANTES de lanzar: dos peticiones concurrentes podrían
    // cruzar el check a la vez (dos pasadas, inofensivo), pero ninguna más
    // dentro de la ventana.
    await cachePutText(cacheKeys.autoReindex, "1", ttls.autoReindex);
    await reindexOne();
    return "reindexado";
  } catch (error) {
    // Nunca debe tumbar la petición que disparó la comprobación.
    console.error("auto-reindexado fallido:", String(error));
    return "error";
  }
}

/**
 * POST /reindex: una pasada de reindexado a demanda. Lo usa GitHub Actions
 * (bucle hasta ronda limpia) y sirve también para un `curl` manual.
 *
 * Devuelve lo mismo que el log `[reindex]` más `fuentes`, que es lo que el
 * bucle de CI necesita para saber cuándo ha terminado: `pendientes === 0`
 * durante `fuentes` pasadas seguidas = índice al día.
 *
 * @param token Secreto del Worker; undefined = no configurado (503)
 */
export async function atenderPeticionReindex(
  request: Request,
  token: string | undefined,
): Promise<Response> {
  const json = (cuerpo: unknown, status: number): Response =>
    new Response(JSON.stringify(cuerpo), {
      status,
      headers: { "content-type": "application/json" },
    });

  if (!token) {
    // Estado previo al paso 5 (secret sin configurar): ni se intenta.
    return json({ ok: false, error: "REINDEX_TOKEN no está configurado." }, 503);
  }
  // Comparación simple a propósito: el endpoint solo dispara un reindexado
  // (no expone material ni admite parámetros) y el token se genera para
  // esto; no justifica complejidad criptográfica aquí.
  if (request.headers.get("authorization") !== `Bearer ${token}`) {
    return json({ ok: false, error: "No autorizado." }, 401);
  }

  // Todo el cuerpo va en try/catch: la respuesta DEBE ser siempre JSON.
  // Una excepción sin capturar se convertía en la página HTML de error de
  // Cloudflare y el bucle de CI no podía distinguirla de un problema suyo.
  try {
    const { sources } = await listSources();
    const resultado = await reindexOne();
    if (!resultado) {
      return json({ ok: false, error: "No hay fuentes que reindexar." }, 500);
    }
    // Un repo falló (p. ej. límite diario de D1): se devuelve como error
    // para que el bucle reintente y, si persiste, falle a la vista de todos
    // en vez de dar por buena una ronda incompleta.
    if (resultado.fallo) {
      return json(
        { ok: false, error: `Reindexado fallido en ${resultado.repo}: ${resultado.fallo}` },
        500,
      );
    }
    return json({ ok: true, ...resultado, fuentes: sources.length }, 200);
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : String(error);
    console.error("POST /reindex falló:", mensaje);
    return json({ ok: false, error: mensaje }, 500);
  }
}
