// Instala una skill de la IA del curso en un solo comando.
//   node scripts/instalar-skill.mjs dwes-UD03
//   node scripts/instalar-skill.mjs DWES/UD03 --destino ~/.claude/skills
//   node scripts/instalar-skill.mjs dwes-UD03 --force
//
// El porqué: la guía pedía tres pasos manuales (descargar el ZIP, renombrar
// la carpeta y corregir el `name:` del frontmatter). Si el nombre de la
// carpeta y el del frontmatter no coinciden, el asistente NO carga la skill
// y el alumno se queda sin saber por qué. Este script hace esos tres pasos
// y comprueba el resultado.
//
// Nota: nunca se llama a process.exit() después de tocar la red: con el
// socket de fetch aún cerrándose, Node en Windows suelta una «Assertion
// failed» de libuv que asusta sin motivo. Se fija process.exitCode y el
// proceso termina solo.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const REPO = "joseluisgs/mcp-daw";
const RAMA = "main"; // las skills se publican en main (gitflow)

const args = process.argv.slice(2);
const forzar = args.includes("--force");
const destino = (() => {
  const i = args.indexOf("--destino");
  return i !== -1 && args[i + 1] ? args[i + 1] : ".";
})();
const objetivo = args.find((a) => !a.startsWith("--"));

function uso(motivo) {
  console.log(
    [
      motivo ? `✗ ${motivo}\n` : "",
      "Uso: node scripts/instalar-skill.mjs <skill> [--destino <carpeta>] [--force]",
      "",
      "  <skill>     dwes-UD03 (o DWES/UD03) · módulos: dwes, prog, eds · unidades: UD01-UD05",
      "  --destino   dónde crear la carpeta (por defecto: el directorio actual)",
      "  --force     sobreescribe si la carpeta ya existe",
      "",
      "Ejemplo: node scripts/instalar-skill.mjs dwes-UD03 --destino .claude/skills",
    ].join("\n"),
  );
  return motivo ? 1 : 0;
}

async function main() {
  if (!objetivo) return uso();
  if (/^(-h|--help)$/i.test(objetivo)) return uso();

  // Acepta "dwes-UD03", "dwes/UD03" o "DWES-UD03": mismo destino canónico.
  const m = /^(dwes|prog|eds)[-/](ud\d{2})$/i.exec(objetivo.trim());
  if (!m) return uso(`"${objetivo}" no parece una skill (formato esperado: dwes-UD03).`);

  const MOD = m[1].toUpperCase();
  const UD = m[2].toUpperCase();
  const nombre = `${m[1].toLowerCase()}-${UD}`; // identificador que debe usar el asistente

  const carpeta = join(destino, nombre);
  const fichero = join(carpeta, "SKILL.md");

  if (existsSync(fichero) && !forzar) {
    return uso(`ya existe ${fichero}. Usa --force si quieres volver a instalarla.`);
  }

  const url = `https://raw.githubusercontent.com/${REPO}/${RAMA}/skills/${MOD}/${UD}/SKILL.md`;
  let texto;
  try {
    const res = await fetch(url);
    if (res.status === 404) {
      console.log(`✗ No existe ${MOD}/${UD} en el repo (${url}).`);
      console.log("  Mira las unidades publicadas con list_sources en el MCP.");
      return 1;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    texto = await res.text();
  } catch (e) {
    console.log(`✗ No se pudo descargar la skill: ${e.message}`);
    console.log("  Comprueba tu conexión y vuelve a intentarlo.");
    return 1;
  }

  if (!/^---\n[\s\S]*?\n---/.test(texto)) {
    console.log("✗ El fichero descargado no tiene frontmatter válido.");
    return 1;
  }
  if (!/^name:/m.test(texto)) {
    console.log("✗ La skill descargada no tiene campo `name:` en el frontmatter.");
    return 1;
  }

  // El `name:` del frontmatter debe coincidir con la carpeta: es la condición
  // que comprueban todos los asistentes para cargarla.
  const conNombre = texto.replace(/^name:.*$/m, `name: ${nombre}`);

  mkdirSync(carpeta, { recursive: true });
  writeFileSync(fichero, conNombre, "utf8");

  // Verificación final: releemos lo escrito y comprobamos la condición real.
  const guardado = readFileSync(fichero, "utf8");
  const nameOk = new RegExp(`^name:\\s*${nombre}\\s*$`, "m").test(guardado);

  console.log(`✓ Skill instalada en ${fichero}`);
  console.log(`  name: ${nombre} ${nameOk ? "(coincide con la carpeta ✓)" : "⚠ ¿revisar?"}`);
  console.log("");
  console.log("Siguiente paso: colócala donde tu asistente la mire");
  console.log("(ver «Paso 1» de docs/tutorial-skills.md) y reinicia/recarga el asistente.");
  return nameOk ? 0 : 1;
}

process.exitCode = await main();
