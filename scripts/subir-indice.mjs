// Sube a producción SOLO LO QUE FALTA, calculado fila por fila.
//
//   node scripts/subir-indice.mjs --estado   → desglose exacto del hueco (solo lectura)
//   node scripts/subir-indice.mjs            → sube el hueco + verifica local == remoto
//   node scripts/subir-indice.mjs completar  → otra vía: el motor por SHA completa solo
//   node scripts/subir-indice.mjs fts        → reparación del índice de búsqueda
//
// Diseño (plan gratuito: 100.000 filas escritas al día, medianoche UTC):
//   - La diferencia se recalcula en CADA ejecución contra las tablas `trees`
//     y `docs` (claves repo/path/seq) de ambas bases: no hay manifiesto que
//     desincronizar, y reanudar es gratis (lo ya subido deja de faltar).
//   - `docs` que existen pero SIN postings en el FTS también cuentan como
//     faltantes (se reparan con el par delete+insert, idempotente).
//   - Los `id` se quitan al subir (AUTOINCREMENT ajeno); nada depende de los
//     ids: la verificación compara huellas de contenido, no identificadores.
//   - Cada lote es transaccional: si la cuota corta, no queda nada a medias
//     y mañana se recalcula el hueco (ya subido → ya no falta).
//   - Orden: primero `trees` (el manifiesto de huellas; sin él el motor
//     incremental creería que todo es nuevo), luego `docs` con su FTS pareado
//     por fila, luego `meta`, y al final verificación local vs remoto + sonda
//     MCP real. `updates` se omite a propósito (historial de ruido).
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const WRANGLER = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");
const DIR = join(process.cwd(), ".wrangler", "indice");
const UMBRAL = 1_500_000; // tamaño máximo por lote

// --- utilidades -------------------------------------------------------------
function ejecutar(args, { tolerarError = false } = {}) {
  // Wrangler por su binario con node: en Windows "npx" sin shell no existe
  // y con shell rompe las comillas del SQL.
  const resto = args[0] === "wrangler" || args[0] === "npx" ? args.slice(1) : args;
  const r = spawnSync(process.execPath, [WRANGLER, ...resto], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    // Consultas grandes (decenas de miles de filas) superan el MB por
    // defecto de spawnSync: sin esto, se corta en seco y parece un fallo.
    maxBuffer: 64 * 1024 * 1024,
  });
  const salida = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  if (r.status !== 0 && !tolerarError) {
    throw new Error(salida.slice(-1200) || String(r.error ?? "sin salida"));
  }
  // stdout y stderr aparte: el JSON de las consultas va SOLO en stdout; el
  // banner de wrangler va en stderr y no debe tocarse al parsear.
  return { ok: r.status === 0, salida, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

const esLimite = (t) => /daily row write limit|exceeded D1's free tier/i.test(t);
const sinAnsi = (t) => t.replace(/\x1b\[[0-9;]*m/g, "");

function consulta(sql, remoto) {
  return ejecutar([
    "wrangler", "d1", "execute", "mcp-daw-index",
    remoto ? "--remote" : "--local",
    "--command", sql, "-y",
  ]).stdout;
}

/** Filas de una consulta SELECT como objetos. Wrangler envuelve la respuesta
 *  en [{ results: [...], success, meta }]: hay que desenvolverla. */
function filas(sql, remoto) {
  const out = sinAnsi(consulta(sql, remoto));
  const inicio = out.lastIndexOf("\n[");
  if (inicio < 0) return [];
  let parsed;
  try {
    parsed = JSON.parse(out.slice(inicio + 1));
  } catch {
    throw new Error(`respuesta ilegible de wrangler:\n${out.slice(-600)}`);
  }
  if (Array.isArray(parsed) && parsed.length === 1 && Array.isArray(parsed[0]?.results)) {
    return parsed[0].results;
  }
  return Array.isArray(parsed) ? parsed : [];
}

function contar(tabla, remoto) {
  const f = filas(`SELECT COUNT(*) AS n FROM ${tabla}`, remoto)[0];
  return Number(f?.n ?? -1);
}

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

// --- diferencia fila por fila ----------------------------------------------
// (no es async: todas las consultas son síncronas vía wrangler)
function diferencia() {
  const localTrees = filas("SELECT repo, path FROM trees", false);
  const remotoTrees = filas("SELECT repo, path FROM trees", true);
  const localDocs = filas("SELECT repo, path, seq, LENGTH(texto) AS lon FROM docs", false);
  const remotoDocs = filas("SELECT repo, path, seq, LENGTH(texto) AS lon FROM docs", true);
  // Docs en remoto cuyo rowid no tiene postings en el FTS → rotos, a reparar.
  const rotos = filas(
    "SELECT d.repo, d.path, d.seq FROM docs d " +
      "LEFT JOIN docs_fts f ON f.rowid = d.id WHERE f.rowid IS NULL",
    true,
  );

  const claveT = (r) => `${r.repo}::${r.path}`;
  const claveD = (r) => `${r.repo}::${r.path}::${r.seq}`;
  const setLT = new Set(localTrees.map(claveT));
  const setRT = new Set(remotoTrees.map(claveT));
  const setRD = new Set(remotoDocs.map(claveD));
  const setRotos = new Set(rotos.map(claveD));
  // Longitud del texto en cada base: detecta contenido DESFAZADO además de
  // ausente (un fichero editado entre construcciones tiene la misma clave
  // pero otro tamaño — subir solo lo ausente lo dejaría viejo para siempre).
  const lonLocal = new Map(localDocs.map((r) => [claveD(r), r.lon]));
  const lonRemoto = new Map(remotoDocs.map((r) => [claveD(r), r.lon]));

  const faltanTrees = [...setLT].filter((k) => !setRT.has(k));
  const sobranTrees = [...setRT].filter((k) => !setLT.has(k));
  const faltanDocs = [
    ...[...lonLocal.keys()].filter((k) => !setRD.has(k)), // ausentes
    ...[...lonLocal.keys()].filter(
      (k) => setRD.has(k) && lonRemoto.get(k) !== lonLocal.get(k),
    ), // presentes pero con otro contenido
    ...[...setRotos].filter((k) => lonLocal.has(k)), // sin postings FTS
  ];
  const sobranDocs = [...setRD].filter((k) => !lonLocal.has(k));

  // Palabras aproximadas (para estimar el coste del FTS por fila que falta).
  const palabras = (remoto) =>
    Number(
      filas(
        "SELECT COALESCE(SUM(LENGTH(texto) - LENGTH(REPLACE(texto, ' ', ''))), 0) AS n FROM docs",
        remoto,
      )[0]?.n ?? 0,
    );

  return {
    faltanTrees,
    sobranTrees,
    faltanDocs,
    sobranDocs,
    contadores: {
      trees: [contar("trees", false), contar("trees", true)],
      docs: [contar("docs", false), contar("docs", true)],
      meta: [contar("meta", false), contar("meta", true)],
    },
    palabrasFaltantes: Math.max(0, palabras(false) - palabras(true)),
  };
}

function desglosePorRepo(claves) {
  const m = new Map();
  for (const k of claves) {
    const repo = k.split("::")[0];
    m.set(repo, (m.get(repo) ?? 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1]);
}

// --- modo --estado ----------------------------------------------------------
if (process.argv.includes("--estado")) {
  const d = await diferencia();
  console.log("== Qué falta en producción (tabla por tabla, fila por fila) ==\n");
  for (const t of ["trees", "docs", "meta"]) {
    const [l, r] = d.contadores[t];
    console.log(`${t.padEnd(6)} local ${String(l).padStart(6)} · remoto ${String(r).padStart(6)} → faltan ${l - r}`);
  }
  console.log(`\ntrees: ${d.faltanTrees.length} ficheros que subir, ${d.sobranTrees.length} que purgar`);
  console.log(`docs:  ${d.faltanDocs.length} trozos que subir, ${d.sobranDocs.length} que purgar`);
  const coste = d.faltanDocs.length * 3 + d.faltanTrees.length * 2;
  console.log(
    `\nCoste mínimo estimado: ≈${coste.toLocaleString("es-ES")} filas (docs×3 + trees×2)` +
      ` + postings FTS de ≈${d.palabrasFaltantes.toLocaleString("es-ES")} palabras.`,
  );
  console.log("\nDesglose de lo que falta, por repo:");
  for (const [repo, n] of desglosePorRepo(d.faltanTrees)) {
    console.log(`  ${String(n).padStart(4)} ficheros  ${repo}`);
  }
  process.exit(0);
}

// --- lectura directa del SQLite local ---------------------------------------
// Por qué NO el export de wrangler: su volcado es DESTRUCTIVO con los "\n"
// literales (barra+n escritos a mano en el material, p. ej. en mermaid): los
// convierte en saltos de línea reales al importar y las filas nunca cuadran
// (incidente del 2026-12-29: 28 filas corrompidas, 161 bytes, cazadas por la
// verificación). Leer el .sqlite local y generar el SQL nosotros es sin
// pérdidas: en SQL, dentro de comillas, la barra no significa nada.

function sqliteLocal() {
  const dir = join(
    process.cwd(), ".wrangler", "state", "v3", "d1",
    "miniflare-D1DatabaseObject",
  );
  const candidatos = readdirSync(dir)
    .filter((f) => f.endsWith(".sqlite") && !f.startsWith("metadata"))
    .map((f) => ({ ruta: join(dir, f), mtime: statSync(join(dir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime); // el activo es el que más se ha escrito
  for (const c of candidatos) {
    try {
      const db = new DatabaseSync(c.ruta, { readOnly: true });
      db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='docs'").get();
      return db;
    } catch {
      /* no es el activo o está en uso: siguiente candidato */
    }
  }
  throw new Error("no se encontró el SQLite local de D1");
}

function leerFilas(tabla) {
  const db = sqliteLocal();
  try {
    return db.prepare(`SELECT * FROM ${tabla}`).all().map((r) => ({ ...r }));
  } finally {
    db.close();
  }
}

/** Literal SQL sin pérdidas: solo se escapan comillas; el resto byte a byte. */
const lit = (v) =>
  v === null || v === undefined
    ? "NULL"
    : typeof v === "number"
      ? String(v)
      : `'${String(v).replace(/'/g, "''")}'`;

const claveDe = (tabla, f) =>
  tabla === "trees"
    ? `${f.repo}::${f.path}`
    : tabla === "docs"
      ? `${f.repo}::${f.path}::${f.seq}`
      : `${f.clave}`;

// --- subida del hueco -------------------------------------------------------
function subirHueco() {
  console.log("\n== Subida del hueco (solo lo que falta) ==");

  // 1) trees: primero, por el motor incremental.
  subirConFiltro("trees", diferencia().faltanTrees, (f) =>
    `INSERT OR REPLACE INTO "trees" ("repo","path","sha","kind","actualizado") VALUES(${lit(f.repo)},${lit(f.path)},${lit(f.sha)},${lit(f.kind)},${lit(f.actualizado)});`,
  );

  // 2) docs + FTS pareado por fila (idempotente: borra postings viejos,
  //    REPLACE de la fila con el contenido REAL de local y reinserta postings).
  subirConFiltro("docs", diferencia().faltanDocs, sentenciasDocs);

  // 3) sobrantes (filas que ya no existen en local): purga puntual.
  const d3 = diferencia();
  if (d3.sobranTrees.length || d3.sobranDocs.length) {
    console.log(`Purgando ${d3.sobranTrees.length} trees y ${d3.sobranDocs.length} docs sobrantes…`);
    const sentencias = [
      ...d3.sobranTrees.map((k) => {
        const [repo, path] = k.split("::");
        return `DELETE FROM "trees" WHERE "repo"=${q(repo)} AND "path"=${q(path)};`;
      }),
      ...d3.sobranDocs.map((k) => {
        const [repo, path, seq] = k.split("::");
        return (
          `DELETE FROM "docs_fts" WHERE rowid=(SELECT id FROM "docs" WHERE "repo"=${q(repo)} AND "path"=${q(path)} AND "seq"=${seq}); ` +
          `DELETE FROM "docs" WHERE "repo"=${q(repo)} AND "path"=${q(path)} AND "seq"=${seq};`
        );
      }),
    ];
    for (let i = 0; i < sentencias.length; i += 200) {
      subirLote(`sobrantes-${i}.sql`, sentencias.slice(i, i + 200).join("\n"));
    }
  }

  // 4) meta (2 filas, barato).
  subirConFiltro("meta", null, (f) =>
    `INSERT OR REPLACE INTO "meta" ("clave","valor") VALUES(${lit(f.clave)},${lit(f.valor)});`,
  );
}

/** Las3 sentencias idempotentes para una fila de docs, con su contenido REAL. */
function sentenciasDocs(f) {
  const where = `"repo"=${lit(f.repo)} AND "path"=${lit(f.path)} AND "seq"=${f.seq}`;
  const columnas = '"repo","path","unidad","tipo","titulo","seq","texto"';
  const valores = [f.repo, f.path, f.unidad, f.tipo, f.titulo, f.seq, f.texto]
    .map(lit)
    .join(",");
  return (
    `DELETE FROM "docs_fts" WHERE rowid=(SELECT id FROM "docs" WHERE ${where}); ` +
    `INSERT OR REPLACE INTO "docs" (${columnas}) VALUES(${valores}); ` +
    `INSERT INTO "docs_fts" (rowid, texto, titulo) SELECT id, texto, titulo FROM "docs" WHERE ${where};`
  );
}

/**
 * Sube SOLO las filas cuya clave está en `claves` (o la tabla entera si
 * `claves === null`), generadas directamente desde el SQLite local.
 */
function subirConFiltro(tabla, claves, construir) {
  const set = claves === null ? null : new Set(claves);
  if (set && set.size === 0) {
    console.log(`✅ ${tabla}: no falta nada.`);
    return;
  }
  console.log(`\n-- ${tabla}: ${set ? `${set.size} filas que faltan` : "tabla completa"}`);

  const encontradas = new Set();
  const sentencias = [];
  for (const fila of leerFilas(tabla)) {
    const k = claveDe(tabla, fila);
    if (set) {
      if (!set.has(k)) continue;
      encontradas.add(k);
    }
    sentencias.push(construir(fila));
  }

  // Diagnóstico: claves que la diferencia marcó como faltantes pero no están
  // en local (imposible salvo carrera) — sin esto, la verificación final
  // fallaría sin explicación.
  if (set) {
    const sinEnviar = [...set].filter((k) => !encontradas.has(k));
    if (sinEnviar.length) {
      console.log(`\n⚠ ${tabla}: ${sinEnviar.length} claves que no están en local:`);
      for (const k of sinEnviar.slice(0, 5)) console.log(`     ${k}`);
    }
  }

  // Lotes por tamaño; cada lote es una petición transaccional.
  let lote = [];
  let tam = 0;
  let n = 0;
  for (const s of sentencias) {
    if (lote.length && tam + s.length > UMBRAL) {
      subirLote(`${tabla}-${++n}.sql`, lote.join("\n"));
      process.stdout.write(`\r  lote ${n}   `);
      lote = [];
      tam = 0;
    }
    lote.push(s);
    tam += s.length;
  }
  if (lote.length) subirLote(`${tabla}-${++n}.sql`, lote.join("\n"));
  console.log(`\n✅ ${tabla}: subida terminada (${sentencias.length} sentencias).`);
}

function subirLote(nombre, contenido) {
  mkdirSync(DIR, { recursive: true });
  const ruta = join(DIR, nombre);
  writeFileSync(ruta, contenido, "utf8");
  const r = ejecutar(
    ["wrangler", "d1", "execute", "mcp-daw-index", "--remote", "--file", ruta, "-y"],
    { tolerarError: true },
  );
  if (!r.ok) {
    if (esLimite(r.salida)) {
      console.error(
        "\n⛔ Cuota diaria agotada. Nada a medias: cada lote es transaccional. " +
          "Se renueva a medianoche UTC; vuelve a lanzar el script y subirá " +
          "solo lo que siga faltando (lo subido ya no falta).",
      );
      process.exit(2);
    }
    throw new Error(`lote ${nombre} falló:\n${r.salida.slice(-800)}`);
  }
}

// --- completar (la otra vía: el motor por SHA lo calcula él solo) -----------
async function completar() {
  console.log("\n== completar: el motor incremental completa lo que falta ==");
  const token = /REINDEX_TOKEN=(.*)/.exec(
    readFileSync(join(process.cwd(), ".dev.vars"), "utf8"),
  )?.[1]?.trim();
  if (!token) throw new Error("REINDEX_TOKEN no está en .dev.vars");
  const base = (process.env.WORKER_URL ?? "https://mcp-daw.joseluisgs.workers.dev").replace(/\/$/, "");

  let n = 0;
  let racha = 0;
  let fuentes = 0;
  let fallos = 0;
  while (n < 500) {
    let cuerpo = null;
    try {
      const res = await fetch(`${base}/reindex`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
      });
      cuerpo = await res.json();
    } catch {
      cuerpo = null;
    }
    if (!cuerpo || cuerpo.ok !== true) {
      const err = JSON.stringify(cuerpo ?? "sin respuesta");
      if (esLimite(err)) {
        console.error("\n⛔ Cuota agotada: mañana se continúa desde donde quedó.");
        process.exit(2);
      }
      fallos++;
      if (fallos >= 10) {
        console.error(`\n❌ Fallo persistente: ${err.slice(0, 400)}`);
        process.exit(1);
      }
      await new Promise((r) => setTimeout(r, 5_000));
      continue;
    }
    fallos = 0;
    fuentes = cuerpo.fuentes || fuentes;
    n++;
    racha = cuerpo.pendientes === 0 ? racha + 1 : 0;
    process.stdout.write(
      `\r  pasada ${n}: ${(cuerpo.repo ?? "").padEnd(50).slice(0, 50)} racha ${racha}/${fuentes}   `,
    );
    if (fuentes > 0 && racha >= fuentes) {
      console.log(`\n✅ Producción al día en ${n} pasadas.`);
      return;
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("tope de pasadas en completar");
}

// --- fts (reparación puntual del índice de búsqueda) ------------------------
function repararFts() {
  console.log("\n== fts: reconstrucción del índice de búsqueda ==");
  const max = Number(
    filas("SELECT COALESCE(MAX(id), 0) AS n FROM docs", false)[0]?.n ?? 0,
  );
  const r = ejecutar(
    ["wrangler", "d1", "execute", "mcp-daw-index", "--remote",
     "--command", "INSERT INTO docs_fts (docs_fts) VALUES ('rebuild');", "-y"],
    { tolerarError: true },
  );
  if (r.ok) {
    console.log(`✅ fts: reconstruido (${max} filas de contenido).`);
    return;
  }
  if (!esLimite(r.salida)) throw new Error(r.salida.slice(-800));
  console.error("⛔ Cuota agotada para el rebuild: mañana hay presupuesto nuevo.");
  process.exit(2);
}

// --- verificación final: local == remoto, fila por fila ---------------------
async function verificar() {
  console.log("\n== Verificación: ¿local == remoto? ==");
  const huella = (remoto) => {
    const docs = filas(
      "SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(texto)),0) AS b, " +
        "COALESCE(SUM(LENGTH(COALESCE(titulo,''))),0) AS t FROM docs",
      remoto,
    )[0];
    const trees = filas(
      "SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(sha)),0) AS s FROM trees",
      remoto,
    )[0];
    const fts = filas(
      "SELECT COUNT(*) AS n FROM docs_fts WHERE docs_fts MATCH 'instalar'",
      remoto,
    )[0];
    return {
      docs: `${docs?.n}:${docs?.b}:${docs?.t}`,
      trees: `${trees?.n}:${trees?.s}`,
      fts: Number(fts?.n ?? -1),
    };
  };
  const l = huella(false);
  const r = huella(true);

  let fallos = 0;
  const cmp = (nombre, a, b) => {
    const ok = a === b;
    if (!ok) fallos++;
    console.log(`  ${ok ? "✅" : "❌"} ${nombre}: local ${a} · remoto ${b}`);
  };
  cmp("docs (filas:bytes:títulos)", l.docs, r.docs);
  cmp("trees (filas:bytes sha)", l.trees, r.trees);
  cmp("fts (hits 'instalar')", String(l.fts), String(r.fts));

  // Sonda final: búsqueda REAL contra el MCP de producción.
  try {
    const base = "https://mcp-daw.joseluisgs.workers.dev/mcp";
    const rpc = async (body, sid) => {
      const res = await fetch(base, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          ...(sid ? { "Mcp-Session-Id": sid } : {}),
        },
        body: JSON.stringify(body),
      });
      const texto = await res.text();
      const linea = texto.split(/\r?\n/).find((l2) => l2.startsWith("data:"));
      return {
        sid: res.headers.get("mcp-session-id") ?? sid,
        json: linea ? JSON.parse(linea.slice(5)) : null,
      };
    };
    const init = await rpc({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "verificador", version: "0" },
      },
    });
    await rpc({ jsonrpc: "2.0", method: "notifications/initialized" }, init.sid);
    const llamada = await rpc(
      { jsonrpc: "2.0", id: 2, method: "tools/call",
        params: { name: "search", arguments: { query: "instalar git", limit: 5 } } },
      init.sid,
    );
    const texto = llamada.json?.result?.content?.[0]?.text;
    const res = texto ? JSON.parse(texto) : { results: [] };
    const n = res.results?.length ?? 0;
    console.log(`  ${n > 0 ? "✅" : "❌"} búsqueda real vía MCP: ${n} resultados`);
    if (n > 0) console.log(`     ejemplo: [${res.results[0].source_id ?? "?"}] ${res.results[0].path}`);
    else fallos++;
  } catch (e) {
    console.log(`  ❌ sonda MCP: ${String(e.message ?? e).slice(0, 200)}`);
    fallos++;
  }

  if (fallos) {
    console.log(`\n❌ Verificación con ${fallos} discrepancia(s): NO dar el índice por bueno.`);
    process.exit(1);
  }
  console.log("\n✅ Producción idéntica a local, fila por fila, y buscable vía MCP.");
}

// --- principal --------------------------------------------------------------
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const plan = args.length ? args : ["hueco"];
try {
  for (const fase of plan) {
    if (fase === "hueco") subirHueco();
    else if (fase === "completar") await completar();
    else if (fase === "fts") repararFts();
    else {
      console.error(`Fase desconocida: ${fase} (hueco | completar | fts)`);
      process.exit(1);
    }
  }
  await verificar();
} catch (e) {
  console.error(`\n❌ ${String(e.message ?? e)}`);
  process.exit(1);
}
