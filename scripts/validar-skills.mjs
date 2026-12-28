// Validador de skills: comprueba que las SKILL.md están listas para producción.
//   node scripts/validar-skills.mjs
// Es el paso 4 del procedimiento de AGENTS.md («generar o actualizar una
// skill»). Sale con código !=0 si algo falla: sirve también en CI.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "skills");
const MODULOS = ["DWES", "PROG", "EDS"];
const UNIDADES = ["UD01", "UD02", "UD03", "UD04", "UD05"];
// Herramientas reales del servidor (src/tools): el flujo de la skill debe
// usar EXACTAMENTE estas llamadas con estos parámetros.
const HERRAMIENTAS = [
  "list_sources",
  "get_unit",
  "list_outcomes",
  "list_documents",
  "search",
  "read",
];
const PARAMS = {
  get_unit: ["unit"],
  list_outcomes: ["unit"],
  search: ["unit"],
  read: ["source_id", "path"],
};

let errores = 0;
const fallo = (fichero, msg) => {
  errores++;
  console.log(`  ✗ [${fichero}] ${msg}`);
};

console.log("== Estructura ==\n");
for (const mod of MODULOS) {
  for (const ud of UNIDADES) {
    const ruta = join(RAIZ, mod, ud, "SKILL.md");
    if (!existsSync(ruta)) {
      fallo(`${mod}/${ud}`, "falta SKILL.md");
      continue;
    }
    const texto = readFileSync(ruta, "utf8");
    const rel = `${mod}/${ud}`;

    // 1) Frontmatter con name y description
    const fm = /^---\n([\s\S]*?)\n---/.exec(texto);
    if (!fm) {
      fallo(rel, "sin frontmatter (---)");
      continue;
    }
    if (!/^name:\s*.+$/m.test(fm[1])) fallo(rel, "frontmatter sin name");
    // El description es el último campo: se captura hasta el final del
    // frontmatter (el cierre --- no forma parte de lo capturado).
    const desc = /^description:\s*>?\s*\n?([\s\S]*)/m.exec(fm[1]);
    if (!desc || desc[1].trim().length < 60) {
      fallo(rel, "frontmatter sin description (o demasiado corta)");
    } else {
      if (!desc[1].includes(ud)) fallo(rel, "description sin el número de unidad");
      if (!desc[1].toUpperCase().includes(mod)) fallo(rel, "description sin el módulo");
    }

    // 2) Flujo obligatorio con todas las herramientas y parámetros reales
    for (const h of HERRAMIENTAS) {
      if (!texto.includes(h)) fallo(rel, `el flujo no menciona ${h}`);
    }
    for (const [h, params] of Object.entries(PARAMS)) {
      const llamada = new RegExp(`${h}\\s*\\([^)]*\\)`);
      const bloque = texto.match(llamada);
      if (!bloque) {
        fallo(rel, `no hay llamada visible ${h}(…)`);
      } else {
        for (const p of params) {
          // get_unit admite la unidad en posición ("dwes-UD01") o con nombre
          // (unit="…"): cualquiera de las dos formas es válida.
          const ok =
            bloque[0].includes(p) ||
            (h === "get_unit" && p === "unit" && /-UD\d{2}/.test(bloque[0]));
          if (!ok) fallo(rel, `la llamada ${h}(…) no usa ${p}`);
        }
      }
    }
    if (!texto.includes("SOLO AHORA")) {
      fallo(rel, "falta el paso «SOLO AHORA proponer código»");
    }

    // 3) Calificador de unidad en las llamadas (dwes-UD03, no UD03 suelto
    //    ni DWES-UD03: el formato canónico lleva el módulo en minúsculas)
    const llamadasUnit = [
      ...[...texto.matchAll(/unit\s*[:=]\s*"([^"]+)"/g)].map((m) => m[1]),
      ...[...texto.matchAll(/get_unit\s*\(\s*"([^"]+)"/g)].map((m) => m[1]),
    ];
    for (const u of llamadasUnit) {
      if (!/^[a-z]+-UD\d{2}$/.test(u)) {
        fallo(rel, `unidad fuera de formato canónico en una llamada: "${u}"`);
      }
    }

    // 4) Nada de material que el agente no puede ver (gitignored: ejemplos/).
    //    Se permite SI se advierte en la misma zona, o si el material lo
    //    publica de verdad (depende del .gitignore de cada unidad).
    const lineas = texto.split("\n");
    lineas.forEach((l, i) => {
      if (!/ejemplos\//.test(l)) return;
      const desde = Math.max(0, i - 2);
      const contexto = lineas.slice(desde, i + 5).join(" ");
      if (!/(no|nunca|gitignore|exclu|ignora|publicad|inaccesib|verifica|list_documents)/i.test(contexto)) {
        fallo(rel, `cita ejemplos/ sin advertir que no está publicado: ${l.trim().slice(0, 90)}`);
      }
    });

    // 5) Sin restos de la plantilla ni cifras caducables típicas
    if (/MOD-UDXX|Título de la unidad|MOD · UD/.test(texto)) {
      fallo(rel, "restos sin sustituir de la plantilla");
    }
    if (/\b\d+\s+ficheros\b|\b\d+\s+apuntes\b/.test(texto)) {
      fallo(rel, "cifra caducable (nº de ficheros/apuntes)");
    }

    // 6) Secciones de radiografía presentes
    for (const seccion of [
      "Temario",
      "practica",
      "Patrones",
      "Proyecto",
      "Transparencias",
      "Puntos de atención",
      "RA",
    ]) {
      if (!texto.includes(seccion)) fallo(rel, `falta la sección «${seccion}»`);
    }

    // 7) Longitud razonable (ni migaja ni libro)
    const totalLineas = texto.split("\n").length;
    if (totalLineas < 60) fallo(rel, `demasiado corto (${totalLineas} líneas)`);
    if (totalLineas > 600) fallo(rel, `demasiado largo (${totalLineas} líneas)`);
  }
}

console.log("\n== Comprobación global ==\n");
const skills = [];
for (const mod of MODULOS) {
  const dir = join(RAIZ, mod);
  if (!existsSync(dir)) {
    fallo(mod, `falta la carpeta ${mod}`);
    continue;
  }
  for (const ud of readdirSync(dir)) {
    if (UNIDADES.includes(ud)) skills.push(`${mod}/${ud}`);
  }
}
console.log(`Skills encontradas: ${skills.length}/${MODULOS.length * UNIDADES.length}`);
if (skills.length < MODULOS.length * UNIDADES.length) {
  fallo("global", "no están las15 unidades");
}

console.log(
  errores === 0
    ? "\n✅ Todas las skills válidas: listas para producción."
    : `\n❌ ${errores} problema(s) que corregir.`,
);
process.exit(errores === 0 ? 0 : 1);
