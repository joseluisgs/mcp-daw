// Prueba E2E completa contra el servidor MCP: las 11 herramientas por el
// protocolo real (JSON-RPC sobre HTTP), tal como lo usaría el agente.
//   node scripts/e2e-remoto.mjs            → producción (por defecto)
//   node scripts/e2e-remoto.mjs <url>      → otro servidor (p. ej. http://127.0.0.1:8787)
const BASE = `${(process.argv[2] ?? "https://mcp-daw.joseluisgs.workers.dev").replace(/\/$/, "")}/mcp`;

async function rpc(body, sesion) {
  const res = await fetch(BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...(sesion ? { "Mcp-Session-Id": sesion } : {}),
    },
    body: JSON.stringify(body),
  });
  const sid = res.headers.get("mcp-session-id") ?? sesion;
  const texto = await res.text();
  let payload = texto;
  if (texto.startsWith("event:") || texto.startsWith("data:")) {
    const linea = texto.split(/\r?\n/).find((l) => l.startsWith("data:"));
    payload = linea ? linea.slice(5).trim() : texto;
  }
  let json;
  try {
    json = JSON.parse(payload);
  } catch {
    json = { _crudo: texto.slice(0, 400), _status: res.status };
  }
  return { sid, json, status: res.status };
}

const init = await rpc({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "smoke-e2e", version: "0" },
  },
});
if (init.json.error) {
  console.log("INIT ERROR:", JSON.stringify(init.json.error));
  process.exit(1);
}
console.log("✅ initialize →", init.json.result.serverInfo);
const sid = init.sid;

await rpc({ jsonrpc: "2.0", method: "notifications/initialized" }, sid);

const lista = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" }, sid);
const nombres = (lista.json.result?.tools ?? []).map((t) => t.name);
console.log(`✅ tools/list → ${nombres.length} herramientas:`, nombres.join(", "));

async function llamada(id, name, args) {
  const r = await rpc(
    { jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } },
    sid,
  );
  const texto = r.json.result?.content?.[0]?.text;
  if (!texto) {
    console.log(`❌ ${name} →`, JSON.stringify(r.json).slice(0, 400));
    return null;
  }
  return JSON.parse(texto);
}

// 1) search con un concepto de clase
const busq = await llamada(3, "search", { query: "patrón mediador CQRS", limit: 3 });
console.log(
  `✅ search → ${busq?.results?.length ?? 0} resultados` +
    (busq?.warning ? ` (aviso: ${busq.warning.slice(0, 60)}…)` : ""),
);
for (const r of busq?.results ?? []) {
  console.log(`   · [${r.source_id ?? "sin-id"}] ${r.repo.split("/")[1]}/${r.path}`);
}

// 2) read usando el source_id del PRIMER resultado (la cadena completa)
const primero = busq?.results?.[0];
if (primero) {
  const leido = await llamada(4, "read", {
    source_id: primero.source_id,
    path: primero.path,
    limit: 5,
  });
  console.log(
    `✅ read(${primero.source_id}, ${primero.path}) → ok=${leido?.ok}` +
      (leido?.ok ? `, ${leido?.totalLines} líneas totales` : `, ${leido?.error}`),
  );
}

// 3) get_module y list_outcomes (las dos últimas del salto de 6 a 8)
const modulo = await llamada(5, "get_module", { module: "dwes" });
console.log(
  `✅ get_module(dwes) → ${modulo?.modulo?.units?.length ?? 0} unidades, ` +
    `${modulo?.modulo?.outcomes?.length ?? 0} RA, guía: ${modulo?.modulo?.guide ? "sí" : "no"}`,
);
const ra = await llamada(6, "list_outcomes", { module: "dwes" });
console.log(
  `✅ list_outcomes(dwes) → ${ra?.outcomes?.length ?? 0} RA: ` +
    (ra?.outcomes ?? []).map((o) => o.code).join(", "),
);

// 4) transparencias (Slidev) y acotación por unidad, por el mismo canal
const slides = await llamada(7, "search", {
  query: "validación formularios",
  kind: "slides",
  limit: 3,
});
console.log(
  `✅ search(kind=slides) → ${slides?.results?.length ?? 0} resultados` +
    (slides?.results?.length
      ? `, p.ej. [${slides.results[0].source_id}] ${slides.results[0].path}`
      : ""),
);

const acotada = await llamada(8, "search", {
  query: "configuración proyecto",
  unit: "dwes-UD03",
  limit: 3,
});
console.log(
  `✅ search(unit=dwes-UD03) → ${acotada?.results?.length ?? 0} resultados:`,
);
for (const r of acotada?.results ?? []) {
  console.log(`   · [${r.source_id ?? "sin-id"}] ${r.path} — ${r.title ?? ""}`);
}

const ambigua = await llamada(9, "search", { query: "clase", unit: "UD03" });
console.log(
  ambigua && ambigua.ok === false
    ? `✅ search(unit=UD03 sin calificar) → pide calificador: ${ambigua.error.slice(0, 70)}…`
    : `❌ search ambigua no devolvió el error esperado: ${JSON.stringify(ambigua).slice(0, 200)}`,
);

// 5) cara positiva: acotado a dwes-UD03, los apuntes de ESE módulo sí salen
const positiva = await llamada(10, "search", {
  query: "validación formularios",
  unit: "dwes-UD03",
  limit: 5,
});
console.log(
  `✅ search(validación, unit=dwes-UD03) → ${positiva?.results?.length ?? 0} resultados: ` +
    (positiva?.results ?? [])
      .map((r) => `${r.source_id ?? r.repo.split("/")[1]}`)
      .join(", "),
);

// 6) las herramientas restantes: fuentes, unidad, árbol y novedades
const fuentes = await llamada(11, "list_sources", {});
console.log(
  `✅ list_sources → ${fuentes?.sources?.length ?? 0} fuentes (${fuentes?.academicYear ?? "?"})`,
);

const unidad = await llamada(12, "get_unit", { unit: "dwes-UD03" });
console.log(
  `✅ get_unit(dwes-UD03) → "${unidad?.unidad?.title ?? "?"}" · ` +
    `${unidad?.unidad?.contents?.length ?? 0} contenidos · ` +
    `${unidad?.unidad?.projects?.length ?? 0} proyectos · ` +
    `${unidad?.unidad?.outcomes?.length ?? 0} RA`,
);

const arbol = await llamada(13, "list_documents", { source_id: "dwes-03" });
console.log(
  `✅ list_documents(dwes-03) → ${arbol?.tree?.length ?? 0} entradas` +
    (arbol?.ok === false ? ` (${arbol.error})` : ""),
);

const novedades = await llamada(14, "list_updates", { days: 7 });
console.log(
  `✅ list_updates(7) → ok=${novedades?.ok} · ${novedades?.updates?.length ?? 0} novedades` +
    ` (desde ${novedades?.since ?? "?"})`,
);

// 7) las tres nuevas (salto de 8 a 11): práctica, proyecto y kit de
// evaluación. Fallan hasta que se despliegue esta versión.
const practica = await llamada(15, "get_practice", { unit: "dwes-UD03", practice: "1" });
console.log(
  `✅ get_practice(dwes-UD03, "1") → ` +
    (practica?.practice
      ? `"${practica.practice.title ?? practica.practice.path}" · ${practica.available.length} prácticas`
      : `sin resolver (${practica?.error ?? `${practica?.matches?.length ?? 0} encajes`})`),
);

const proyecto = await llamada(16, "get_project", { project: "tiendadawweb" });
console.log(
  `✅ get_project(tiendadawweb) → ` +
    (proyecto?.project
      ? `${proyecto.project.id} · README ${proyecto.project.readme.totalLines} líneas · ` +
        `${proyecto.project.structure.solutions.length} soluciones · ` +
        `${proyecto.project.structure.projects.length} .csproj`
      : proyecto?.matches?.length
        ? `${proyecto.matches.length} encajes: ${proyecto.matches.map((m) => m.id).join(", ")}`
        : `(${proyecto?.error ?? "sin datos"})`),
);

const kit = await llamada(17, "get_assessment", { unit: "dwes-UD03" });
console.log(
  `✅ get_assessment(dwes-UD03) → ${kit?.outcomes?.length ?? 0} RA, ` +
    `${kit?.deliverables?.practices?.length ?? 0} entregables, ` +
    `${kit?.reference?.solutions?.length ?? 0} carpetas de solución, ` +
    `${kit?.reference?.projects?.length ?? 0} proyectos` +
    (kit?.ok === false ? ` (${kit.error})` : ""),
);
