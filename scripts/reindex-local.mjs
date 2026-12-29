// Reindexado LOCAL completo bajo demanda.
//   node scripts/reindex-local.mjs           ← incremental (compara huellas)
//   node scripts/reindex-local.mjs --nuevo   ← limpia y reconstruye de cero
//
// Por qué existe: en local no hay cuota de D1, así que reconstruir es gratis.
// Sirve para tener el índice local al día antes de una subida a producción
// (scripts/subir-indice.mjs) o para validar cambios del indexador.
//
// Mecanismo: arranca `wrangler dev --test-scheduled`, dispara el cron con
// /__scheduled pasada a pasada hasta completar una ronda entera sin
// pendientes, y al salir mata el ÁRBOL COMPLETO de procesos (en Windows,
// matar solo al hijo deja wrangler huérfano ocupando el puerto — lección
// aprendida en el incidente del2026-12-28).
import { spawn, spawnSync } from "node:child_process";
import { createConnection } from "node:net";
import { join } from "node:path";

const PUERTO = 8787;
const BASE = `http://127.0.0.1:${PUERTO}`;
const TOPE_PASADAS = 800;
const NUEVO = process.argv.includes("--nuevo");

const WRANGLER = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

function ejecutar(args) {
  // Wrangler por su binario con node: en Windows, "npx" sin shell no existe
  // y con shell rompe las comillas del SQL.
  const resto = args[0] === "wrangler" || args[0] === "npx" ? args.slice(1) : args;
  const r = spawnSync(process.execPath, [WRANGLER, ...resto], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.status !== 0) {
    console.error((r.stdout ?? "") + (r.stderr ?? ""));
    throw new Error(`falló: wrangler ${args.join(" ")}`);
  }
  return r.stdout ?? "";
}

function puertoLibre(puerto) {
  return new Promise((resolve) => {
    const c = createConnection({ host: "127.0.0.1", port: puerto });
    c.once("connect", () => {
      c.destroy();
      resolve(false);
    });
    c.once("error", () => resolve(true));
  });
}

function matarArbol(pid) {
  // spawnSync, no spawn: con spawn asíncrono y exit() inmediato, taskkill
  // ni siquiera llega a lanzarse y wrangler queda huérfano (bug reproducido
  // el 2026-12-29: cuatro procesos vivos tras una ejecución "limpia").
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        /* ya no está */
      }
    }
  }
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

// --- 1) Limpieza opcional ---------------------------------------------------
if (NUEVO) {
  console.log("Limpiando el índice local…");
  ejecutar([
    "wrangler",
    "d1",
    "execute",
    "mcp-daw-index",
    "--local",
    "--command",
    "DELETE FROM docs; DELETE FROM trees; DELETE FROM meta; DELETE FROM updates; " +
      "INSERT INTO docs_fts(docs_fts) VALUES('delete-all');",
    "-y",
  ]);
  console.log("Índice local vacío.\n");
}

// --- 2) Puerto libre --------------------------------------------------------
if (!(await puertoLibre(PUERTO))) {
  console.error(
    `El puerto ${PUERTO} está ocupado (¿un wrangler dev de antes?). ` +
      "Ciérralo antes de lanzar el script.",
  );
  process.exit(1);
}

// --- 3) Arrancar wrangler dev ----------------------------------------------
console.log("Arrancando wrangler dev…");
const hijo = spawn("npx", ["wrangler", "dev", "--test-scheduled", "--port", String(PUERTO)], {
  cwd: process.cwd(),
  shell: true,
  stdio: ["ignore", "pipe", "pipe"],
});

let buffer = "";
const porLeer = [];
let esperando = null;
const tratar = (texto) => {
  buffer += texto;
  if (texto.includes("reindex fallido")) console.error(texto.trim());
  for (const linea of texto.split(/\r?\n/)) {
    if (!linea.includes("[reindex]")) continue;
    if (esperando) {
      const r = esperando;
      esperando = null;
      r(linea);
    } else {
      porLeer.push(linea);
    }
  }
};
hijo.stdout.on("data", (d) => tratar(d.toString()));
hijo.stderr.on("data", (d) => tratar(d.toString()));
hijo.on("exit", (codigo) => {
  console.error(`\nwrangler dev terminó con código ${codigo}`);
  process.exit(1);
});

const salir = (codigo) => {
  matarArbol(hijo.pid);
  process.exit(codigo);
};
process.on("SIGINT", () => salir(130));

function esperarLinea() {
  if (porLeer.length > 0) return Promise.resolve(porLeer.shift());
  return new Promise((resolve) => {
    esperando = resolve;
  });
}

// --- 4) Esperar a que NUESTRO worker responda -------------------------------
const inicio = Date.now();
let listo = false;
while (Date.now() - inicio < 120_000) {
  try {
    const res = await fetch(`${BASE}/`);
    const cuerpo = await res.text();
    // No basta con un200: puede haber un wrangler ajeno en el puerto.
    if (res.ok && cuerpo.includes('"mcp-daw"')) {
      listo = true;
      break;
    }
  } catch {
    /* aún no levanta */
  }
  await dormir(1_000);
}
if (!listo) {
  console.error("wrangler dev no respondió en2 minutos.");
  salir(1);
}
console.log("Listo. Reindexando…\n");

// --- 5) Bucle hasta ronda limpia -------------------------------------------
let n = 0;
let racha = 0;
let fuentes = 0;
try {
  while (n < TOPE_PASADAS) {
    const disparo = await fetch(`${BASE}/__scheduled`);
    if (disparo.status !== 200) {
      throw new Error(`GET /__scheduled devolvió ${disparo.status}`);
    }
    const linea = await esperarLinea();
    const pendientes = Number(/(\d+) pendientes/.exec(linea)?.[1] ?? 0);
    const f = Number(/\/(\d+)\)/.exec(linea)?.[1] ?? 0);
    if (f > 0) fuentes = f;
    n++;
    racha = pendientes === 0 ? racha + 1 : 0;
    const repo = /reindex\] ([^:]+):/.exec(linea)?.[1] ?? "";
    process.stdout.write(
      `\r pasada ${n}: ${repo.padEnd(55).slice(0, 55)} racha ${racha}/${fuentes || "?"}   `,
    );
    if (fuentes > 0 && racha >= fuentes) {
      console.log(`\n\n✅ Índice local al día en ${n} pasadas.`);
      salir(0);
    }
  }
  throw new Error(`tope de ${TOPE_PASADAS} pasadas alcanzado`);
} catch (e) {
  console.error(`\n❌ ${e.message}`);
  salir(1);
}
