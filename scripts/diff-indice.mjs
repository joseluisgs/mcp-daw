// ¿Qué hay pendiente de reindexar? Compara el manifiesto de D1 (producción)
// con el árbol real de GitHub, aplicando LAS MISMAS reglas que el motor
// (src/domain/extensions.ts): lo que el motor ignora, este script lo ignora
// también — así no aparecen falsos pendientes como package-lock.json o
// wwwroot/lib/bootstrap/dist/.
//
//   node scripts/diff-indice.mjs                 → todos los repos indexados
//   node scripts/diff-indice.mjs Programacion    → solo los que casen con eso
//
// Solo lectura: exporta `trees` con wrangler (SELECT, sin cuota) y consulta
// la API de GitHub con el PAT de .dev.vars.
import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");

// --- Espejo de src/domain/extensions.ts ------------------------------------
// Si cambian las reglas del indexador, cambiarlas también aquí.
const BINARY_EXTENSIONS = [
  ".pdf", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico",
  ".zip", ".rar", ".7z", ".gz", ".exe", ".dll", ".jar", ".class",
  ".mp3", ".mp4", ".avi", ".woff", ".woff2", ".ttf", ".eot",
];
const IGNORE_DIR_PARTS = [
  "/bin/", "/obj/", "/node_modules/", "/.git/", "/dist/",
  "/.wrangler/", "/.vs/", "/.idea/",
];
const IGNORE_FILES = new Set([".DS_Store", "package-lock.json"]);
// ---------------------------------------------------------------------------

const filtrado = process.argv.slice(2).filter((a) => !a.startsWith("--"));

function ignorado(path) {
  if (IGNORE_DIR_PARTS.some((p) => path.includes(p))) return true;
  const nombre = path.split("/").pop() ?? "";
  return IGNORE_FILES.has(nombre);
}

function clasificar(path) {
  const ext = (path.match(/\.[^.\/]+$/) ?? [""])[0].toLowerCase();
  if (/\.md$/i.test(path)) return "prose";
  if (BINARY_EXTENSIONS.includes(ext)) return "binary";
  return "code";
}

// 1) Manifiesto de producción (solo lectura).
console.log("Exportando trees de D1 (producción)…");
const crudo = execSync(
  'npx wrangler d1 execute mcp-daw-index --remote --json --command "SELECT repo, path, sha, kind FROM trees"',
  { cwd: RAIZ, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] },
);
const d1 = JSON.parse(crudo.replace(/^\uFEFF/, ""))[0].results;

const porRepo = new Map();
for (const r of d1) {
  if (ignorado(r.path)) continue; // el motor no los ve: no son pendiente
  if (filtrado.length && !filtrado.some((f) => r.repo.includes(f))) continue;
  if (!porRepo.has(r.repo)) porRepo.set(r.repo, new Map());
  porRepo.get(r.repo).set(r.path, r);
}

// 2) PAT de GitHub (sube el límite de 60 a 5000 llamadas/h).
const vars = join(RAIZ, ".dev.vars");
const token = existsSync(vars) ? /GITHUB_TOKEN=(\S+)/.exec(readFileSync(vars, "utf8"))?.[1] : null;
if (!token) console.log("⚠ Sin GITHUB_TOKEN en .dev.vars: cuota anónima (60/h).");

// 3) Diff por repo.
let tIdx = 0, tBin = 0, tBorr = 0;
for (const [repo, indexado] of porRepo) {
  const res = await fetch(`https://api.github.com/repos/${repo}/git/trees/main?recursive=1`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "diff-indice",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    console.log(`✗ ${repo}: HTTP ${res.status}`);
    continue;
  }
  const gh = (await res.json()).tree.filter((t) => t.type === "blob" && !ignorado(t.path));

  let idx = 0, bin = 0, borr = 0;
  const tocados = [];
  for (const blob of gh) {
    const previo = indexado.get(blob.path);
    if (!previo) {
      if (clasificar(blob.path) === "binary") bin++;
      else { idx++; tocados.push(`NUEVO ${blob.path}`); }
      continue;
    }
    if (previo.sha !== blob.sha) {
      if (previo.kind === "binary" || clasificar(blob.path) === "binary") bin++;
      else { idx++; tocados.push(`CAMBIA ${blob.path}`); }
    }
  }
  for (const [path] of indexado) if (!gh.some((b) => b.path === path)) { borr++; tocados.push(`BORRADO ${path}`); }

  tIdx += idx; tBin += bin; tBorr += borr;
  if (idx + bin + borr > 0) {
    console.log(`\n${repo} → ${idx} indexables + ${bin} binarios + ${borr} borrados`);
    for (const t of tocados.slice(0, 8)) console.log(`    · ${t}`);
    if (tocados.length > 8) console.log(`    … y ${tocados.length - 8} más`);
  }
}

console.log(`\n=== TOTAL ===`);
console.log(`Indexables: ${tIdx} · binarios: ${tBin} · borrados: ${tBorr}`);
const filas = tIdx * 4 + tBin * 2 + tBorr * 2;
console.log(`Escrituras D1 estimadas ≈ ${filas} (≈ ${((filas / 100000) * 100).toFixed(1)} % de la cuota diaria)`);
if (tIdx + tBin + tBorr === 0) console.log("✅ Índice al día: nada que reindexar.");
