// Adaptador de la verdad (nivel 1): todo lo persistente vive en D1.
// La caché nunca toca estas funciones directamente: las llama desde los
// servicios, que son los que deciden el patrón cache-aside.
import { env } from "cloudflare:workers";

function db(): D1Database {
  return env.DB;
}

export interface TreeEntry {
  path: string;
  sha: string;
  kind: string;
}

export interface DocInput {
  unidad: string | null;
  tipo: string;
  titulo: string | null;
  seq: number;
  texto: string;
}

export interface SearchHit {
  repo: string;
  path: string;
  tipo: string;
  titulo: string | null;
  seq: number;
  fragmento: string;
  relevancia: number;
}

export const d1 = {
  // --- metadatos ---------------------------------------------------------

  async getMeta(clave: string): Promise<string | null> {
    const row = await db()
      .prepare("SELECT valor FROM meta WHERE clave = ?")
      .bind(clave)
      .first<{ valor: string }>();
    return row?.valor ?? null;
  },

  async setMeta(clave: string, valor: string): Promise<void> {
    await db()
      .prepare(
        "INSERT INTO meta (clave, valor) VALUES (?, ?) " +
          "ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor",
      )
      .bind(clave, valor)
      .run();
  },

  // --- árboles (motor del reindexado incremental) ------------------------

  async listTrees(repo: string): Promise<TreeEntry[]> {
    const res = await db()
      .prepare("SELECT path, sha, kind FROM trees WHERE repo = ? ORDER BY path")
      .bind(repo)
      .all<{ path: string; sha: string; kind: string }>();
    return res.results ?? [];
  },

  /** Sustituye el árbol de un repo de golpe (transacción: o todo o nada). */
  async replaceTree(repo: string, entries: TreeEntry[]): Promise<void> {
    const actualizado = new Date().toISOString();
    const stmts = [
      db().prepare("DELETE FROM trees WHERE repo = ?").bind(repo),
      ...entries.map((e) =>
        db()
          .prepare(
            "INSERT INTO trees (repo, path, sha, kind, actualizado) VALUES (?, ?, ?, ?, ?)",
          )
          .bind(repo, e.path, e.sha, e.kind, actualizado),
      ),
    ];
    await db().batch(stmts);
  },

  // --- documentos e índice ------------------------------------------------

  /**
   * Sustituye TODO el contenido de un fichero (borra lo anterior y añade lo
   * nuevo) manteniendo `docs` y `docs_fts` a la vez: así nunca quedan trozos
   * huérfanos que hagan aparecer en search material que ya no existe.
   */
  async replaceDocs(
    repo: string,
    path: string,
    docs: DocInput[],
  ): Promise<void> {
    const borrar = db()
      .prepare("DELETE FROM docs WHERE repo = ? AND path = ?")
      .bind(repo, path);
    if (docs.length === 0) {
      await borrar.run();
      return;
    }

    const stmts = [borrar];
    for (const d of docs) {
      stmts.push(
        db()
          .prepare(
            "INSERT INTO docs (repo, path, unidad, tipo, titulo, seq, texto) " +
              "VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id",
          )
          .bind(repo, path, d.unidad, d.tipo, d.titulo, d.seq, d.texto),
      );
    }
    // Primero insertamos todos los docs (para conocer sus ids)…
    const resultados = await db().batch<{ id: number }>(stmts);
    // …y después sus postings en FTS5, con el rowid que les corresponde.
    const fts = docs.map((d, i) => {
      const id = resultados[i + 1]?.results?.[0]?.id;
      return db()
        .prepare("INSERT INTO docs_fts (rowid, texto, titulo) VALUES (?, ?, ?)")
        .bind(id, d.texto, d.titulo ?? "");
    });
    await db().batch(fts);
  },

  /** Borra de golpe todo el contenido de un repo (repo fuera de fuentes). */
  async deleteDocs(repo: string): Promise<void> {
    await db().batch([
      db()
        .prepare(
          "DELETE FROM docs_fts WHERE rowid IN (SELECT id FROM docs WHERE repo = ?)",
        )
        .bind(repo),
      db().prepare("DELETE FROM docs WHERE repo = ?").bind(repo),
      db().prepare("DELETE FROM trees WHERE repo = ?").bind(repo),
    ]);
  },

  /**
   * Borra el contenido de UN fichero. Se usa cuando el profesor borra un
   * apunte: sus trozos dejan de aparecer en `search`.
   */
  async deleteDocsFile(repo: string, path: string): Promise<void> {
    await db().batch([
      db()
        .prepare(
          "DELETE FROM docs_fts WHERE rowid IN (SELECT id FROM docs WHERE repo = ? AND path = ?)",
        )
        .bind(repo, path),
      db()
        .prepare("DELETE FROM docs WHERE repo = ? AND path = ?")
        .bind(repo, path),
    ]);
  },

  /**
   * Actualiza UNA entrada del árbol. A diferencia de `replaceTree`, permite
   * reindexado parcial: los ficheros aún no procesados conservan su SHA
   * anterior y se vuelven a coger en la siguiente pasada.
   */
  async upsertTree(repo: string, entry: TreeEntry): Promise<void> {
    await db()
      .prepare(
        "INSERT INTO trees (repo, path, sha, kind, actualizado) VALUES (?, ?, ?, ?, ?) " +
          "ON CONFLICT(repo, path) DO UPDATE SET sha = excluded.sha, " +
          "kind = excluded.kind, actualizado = excluded.actualizado",
      )
      .bind(repo, entry.path, entry.sha, entry.kind, new Date().toISOString())
      .run();
  },

  async deleteTreeEntry(repo: string, path: string): Promise<void> {
    await db()
      .prepare("DELETE FROM trees WHERE repo = ? AND path = ?")
      .bind(repo, path)
      .run();
  },

  /** Borra el árbol completo de un repo (purga de fuentes dadas de baja). */
  async deleteTree(repo: string): Promise<void> {
    await db().prepare("DELETE FROM trees WHERE repo = ?").bind(repo).run();
  },

  /**
   * Repos con contenido en el índice. El árbol es el manifiesto de lo
   * indexado (se actualiza con cada fichero), así que con esta lista se
   * sabe qué repos deberían seguir siendo fuente.
   */
  async listReposIndexados(): Promise<string[]> {
    const res = await db()
      .prepare("SELECT DISTINCT repo FROM trees")
      .all<{ repo: string }>();
    return (res.results ?? []).map((r) => r.repo);
  },

  /**
   * Búsqueda FTS5. `terminos` llegan ya normalizados; aquí se monta la
   * expresión entre comillas para que el usuario no pueda romper la sintaxis
   * del motor con caracteres raros. Los filtros unit/tipo se aplican en SQL:
   * la regla de "no material de unidades superiores" se cumple en la base de
   * datos, no en el agente.
   */
  async search(params: {
    terminos: string[];
    unidad?: string;
    tipo?: string;
    limit: number;
  }): Promise<SearchHit[]> {
    if (params.terminos.length === 0) return [];

    const expr = params.terminos
      .map((t) => `"${t.replaceAll('"', '""')}"`)
      .join(" OR ");

    const filtros: string[] = [];
    const args: (string | number)[] = [expr];
    if (params.unidad) {
      // `unidad` guarda una lista separada por comas (un proyecto puede servir
      // a varias unidades): se busca como elemento exacto de la lista.
      filtros.push("((',' || d.unidad || ',') LIKE ?)");
      args.push(`%,${params.unidad},%`);
    }
    if (params.tipo) {
      filtros.push("d.tipo = ?");
      args.push(params.tipo);
    }
    const where = filtros.length ? `AND ${filtros.join(" AND ")}` : "";
    args.push(params.limit);

    const res = await db()
      .prepare(
        `SELECT d.repo, d.path, d.tipo, d.titulo, d.seq,
                snippet(docs_fts, 0, '', '', '…', 16) AS fragmento,
                bm25(docs_fts) AS relevancia
         FROM docs_fts
         JOIN docs d ON d.id = docs_fts.rowid
         WHERE docs_fts MATCH ?
           ${where}
         ORDER BY relevancia
         LIMIT ?`,
      )
      .bind(...args)
      .all<SearchHit>();

    return res.results ?? [];
  },

  /**
   * ¿Está el índice vacío? Lo usa `search` para avisar: mientras no haya
   * primer reindexado, "0 resultados" no significa "no hay material".
   */
  async indiceVacio(): Promise<boolean> {
    const fila = await db()
      .prepare("SELECT COUNT(*) AS n FROM docs")
      .first<{ n: number }>();
    return (fila?.n ?? 0) === 0;
  },

  // --- novedades ----------------------------------------------------------

  async recordUpdate(
    repo: string,
    path: string,
    accion: "added" | "modified" | "deleted",
  ): Promise<void> {
    await db()
      .prepare(
        "INSERT INTO updates (repo, path, accion, cuando) VALUES (?, ?, ?, ?)",
      )
      .bind(repo, path, accion, new Date().toISOString())
      .run();
  },

  async listUpdates(desdeIso: string): Promise<
    Array<{ repo: string; path: string; accion: string; cuando: string }>
  > {
    const res = await db()
      .prepare(
        "SELECT repo, path, accion, cuando FROM updates WHERE cuando >= ? " +
          "ORDER BY cuando DESC",
      )
      .bind(desdeIso)
      .all<{ repo: string; path: string; accion: string; cuando: string }>();
    return res.results ?? [];
  },

  /** Purga de novedades antiguas: la tabla no debe crecer sin límite. */
  async pruneUpdates(conservarDesdeIso: string): Promise<void> {
    await db()
      .prepare("DELETE FROM updates WHERE cuando < ?")
      .bind(conservarDesdeIso)
      .run();
  },
};
