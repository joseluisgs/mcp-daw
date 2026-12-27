// RepoScanner: convierte el árbol crudo de GitHub en un manifiesto con el
// tipo de cada fichero. Es la pieza que hace el reindexado incremental
// barato: un diff de SHA y solo se descarga lo que cambió.
import { classifyFile, type ContentKind } from "./classifier";
import type { TreeBlob } from "../infra/github";

export interface ScanEntry {
  path: string;
  sha: string;
  kind: ContentKind;
}

export function toScanEntries(
  repo: string,
  blobs: TreeBlob[],
  contenidos?: Map<string, string>,
): ScanEntry[] {
  const entradas: ScanEntry[] = [];
  for (const blob of blobs) {
    const contenido = contenidos?.get(blob.path);
    const kind = classifyFile(repo, blob.path, contenido);
    // `ignore` no se registra ni siquiera en el árbol: bin/, obj/ y demás
    // basura de build no deben aparecerle ni a list_documents.
    if (kind === "ignore") continue;
    entradas.push({ path: blob.path, sha: blob.sha, kind });
  }
  return entradas;
}
