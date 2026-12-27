-- Esquema de la verdad (nivel 1 del diseño): ver docs/arquitectura.md §4.1.
-- Todo lo persistente del proyecto vive aquí; KV es solo caché.

-- Metadatos del reindexado (última pasada, versión del índice).
CREATE TABLE meta (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);

-- Árboles con huella: el motor del reindexado incremental. Al comparar estos
-- SHA con los del árbol actual de GitHub se decide qué descargar.
CREATE TABLE trees (
  repo TEXT NOT NULL,
  path TEXT NOT NULL,
  sha TEXT NOT NULL,
  kind TEXT NOT NULL,
  actualizado TEXT NOT NULL,
  PRIMARY KEY (repo, path)
);

-- Contenido indexable (los trozos). `id` explícito porque FTS5 con tabla
-- externa necesita un rowid estable al que apuntar.
CREATE TABLE docs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  repo TEXT NOT NULL,
  path TEXT NOT NULL,
  unidad TEXT,
  tipo TEXT NOT NULL,
  titulo TEXT,
  seq INTEGER NOT NULL,
  texto TEXT NOT NULL,
  UNIQUE (repo, path, seq)
);

-- Búsqueda en texto completo. Tabla externa: FTS5 solo guarda los postings
-- y el texto sigue viviendo en `docs` (sin duplicarlo). Nos da bm25(),
-- snippet() y highlight() de serie.
CREATE VIRTUAL TABLE docs_fts USING fts5(
  texto,
  titulo,
  content='docs',
  content_rowid='id'
);

-- Novedades para list_updates. Se conserva una ventana; lo antiguo se purga
-- en cada reindexado completo.
CREATE TABLE updates (
  repo TEXT NOT NULL,
  path TEXT NOT NULL,
  accion TEXT NOT NULL,
  cuando TEXT NOT NULL
);

CREATE INDEX idx_updates_cuando ON updates(cuando);
CREATE INDEX idx_docs_unidad ON docs(unidad, tipo);
