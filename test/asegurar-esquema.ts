import { env } from "cloudflare:workers";
import esquema from "../migrations/0001_esquema.sql?raw";

/**
 * Asegura el esquema D1 antes de cualquier test que toque la verdad.
 * El plugin no aplica migraciones solo y cada archivo de test corre en su
 * propio entorno, así que hay que aplicarlo aquí. El SQL llega embebido
 * porque workerd no tiene acceso al disco.
 */
export async function asegurarEsquema(): Promise<void> {
  const existe = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE name = 'docs'",
  ).first();
  if (existe) return;

  // D1 `exec` parte el guion por líneas y se queda con un CREATE a medias.
  // Se quitan los comentarios `--` (documentación del fichero) y se ejecuta
  // sentencia a sentencia: aquí no hay `;` dentro de cadenas, es seguro.
  const sentencias = esquema
    .replace(/^\s*--.*$/gm, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const sql of sentencias) {
    await env.DB.prepare(sql).run();
  }
}
