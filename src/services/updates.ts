// Servicio de novedades: "¿qué hay nuevo desde la última clase?".
// Alimenta el reindexado (que registra cada alta/baja/cambio) y solo lee.
import { d1 } from "../infra/d1";

export const UPDATES_MAX_DAYS = 90;
const UPDATES_DEFAULT_DAYS = 7;

export interface UpdatesResponse {
  ok: true;
  since: string;
  updates: Array<{ repo: string; path: string; action: string; when: string }>;
}

export async function listUpdates(
  days?: number,
): Promise<UpdatesResponse | { ok: false; error: string }> {
  const dias = Math.min(
    Math.max(1, Math.floor(days ?? UPDATES_DEFAULT_DAYS)),
    UPDATES_MAX_DAYS,
  );
  const desde = new Date(Date.now() - dias * 24 * 60 * 60 * 1000);

  const filas = await d1.listUpdates(desde.toISOString());
  return {
    ok: true,
    since: desde.toISOString(),
    updates: filas.map((f) => ({
      repo: f.repo,
      path: f.path,
      action: f.accion,
      when: f.cuando,
    })),
  };
}
