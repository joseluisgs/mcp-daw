// Servicio de árbol de documentos: qué ficheros tiene una fuente y de qué
// tipo son. Sirve para que el agente NO invente rutas (el fallo número uno).
import { type Source } from "../sources";
import { findSource } from "./discovery";
import { d1 } from "../infra/d1";
import {
  cacheGetJson,
  cachePutJson,
  cacheKeys,
  ttls,
} from "../infra/cache";
import { fetchRepoMeta, fetchTreeBlobs } from "../infra/github";
import { toScanEntries } from "../indexer/scanner";

export interface TreeItem {
  path: string;
  type: "file" | "dir";
  kind?: string;
}

export type TreeResult =
  | { ok: true; source: { id: string; repo: string; name: string }; tree: TreeItem[] }
  | { ok: false; error: string };

export async function listDocuments(sourceId: string): Promise<TreeResult> {
  // La lista de fuentes es la descubierta (autodescubrimiento), no una
  // escrita a mano: un source_id inventado no pasa de aquí.
  const source = await findSource(sourceId);
  if (!source) {
    return {
      ok: false,
      error: `source_id "${sourceId}" no existe. Llama antes a list_sources.`,
    };
  }

  // Caché del árbol listo (cache-aside, TTL corto).
  const clave = cacheKeys.tree(source.id);
  const cacheado = await cacheGetJson<TreeItem[]>(clave);
  if (cacheado) {
    return { ok: true, source: cabecera(source), tree: cacheado };
  }

  // Verdad: el árbol indexado en D1…
  let entradas = await d1.listTrees(source.repo);

  // …o, si la fuente aún no se ha reindexado, el árbol vivo de GitHub.
  // Así el agente puede navegar una unidad publicada hace un momento sin
  // esperar al siguiente ciclo de reindexado.
  if (entradas.length === 0) {
    const meta = await fetchRepoMeta(source.repo);
    const { blobs } = await fetchTreeBlobs(source.repo, meta.defaultBranch);
    entradas = toScanEntries(source.repo, blobs);
  }

  const archivos: TreeItem[] = entradas
    .map((e) => ({ path: e.path, type: "file" as const, kind: e.kind }))
    .sort((a, b) => a.path.localeCompare(b.path));

  // Carpetas derivadas: el agente navega por carpetas (`soluciones/`, `doc/`…)
  // sin que haya que guardarlas aparte.
  const carpetas = new Set<string>();
  for (const archivo of archivos) {
    const partes = archivo.path.split("/");
    partes.pop();
    let acumulado = "";
    for (const parte of partes) {
      acumulado += `${parte}/`;
      carpetas.add(acumulado);
    }
  }

  const tree: TreeItem[] = [
    ...[...carpetas].sort().map((path) => ({ path, type: "dir" as const })),
    ...archivos,
  ];

  await cachePutJson(clave, tree, ttls.fileInfo);
  return { ok: true, source: cabecera(source), tree };
}

function cabecera(source: Source): { id: string; repo: string; name: string } {
  return { id: source.id, repo: source.repo, name: source.name };
}
