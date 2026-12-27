// Servicio de unidad: responde "¿qué se ha dado y qué proyectos tocan?"
// leyendo el README del profesor — nunca una lista codificada por mí.
// Si él cambia los proyectos recomendados, cambia solo, sin tocar código.
import { SOURCES } from "../sources";
import { cacheGetJson, cachePutJson, cacheKeys, ttls } from "../infra/cache";
import { fetchRawFile, fetchRepoMeta } from "../infra/github";

export interface Unidad {
  unit: string;
  title: string | null;
  readme: { repo: string; path: string };
  contents: Array<{ path: string; title: string }>;
  projects: Array<{ name: string; url: string }>;
  videos: Array<{ title: string; url: string }>;
  /** Resultados de aprendizaje y criterios, tal como están en tu README. */
  outcomes: Array<{
    code: string;
    text: string;
    criteria: Array<{ letter: string; text: string }>;
  }>;
}

export type UnidadResult = { ok: true; unidad: Unidad } | { ok: false; error: string };

export async function getUnit(unit: string): Promise<UnidadResult> {
  const unidad = unit.trim().toUpperCase();
  const source = SOURCES.find(
    (s) => s.kind === "notes" && s.units?.includes(unidad),
  );
  if (!source) {
    return {
      ok: false,
      error: `No hay ninguna unidad "${unit}". Usa list_sources(kind="notes") para ver las disponibles.`,
    };
  }

  const clave = cacheKeys.unit(unidad);
  const cacheada = await cacheGetJson<Unidad>(clave);
  if (cacheada) return { ok: true, unidad: cacheada };

  const meta = await fetchRepoMeta(source.repo);
  const readme = await fetchRawFile(source.repo, meta.defaultBranch, "README.md");
  if (readme === null) {
    return { ok: false, error: `El repo ${source.repo} no tiene README.md.` };
  }

  const parsed = parseReadme(readme);
  const resultado: Unidad = {
    unit: unidad,
    title: parsed.title,
    readme: { repo: source.repo, path: "README.md" },
    contents: parsed.contents,
    projects: parsed.projects,
    videos: parsed.videos,
    outcomes: parsed.outcomes,
  };

  await cachePutJson(clave, resultado, ttls.fileInfo);
  return { ok: true, unidad: resultado };
}

export interface ReadmeParseado {
  title: string | null;
  contents: Array<{ path: string; title: string }>;
  projects: Array<{ name: string; url: string }>;
  videos: Array<{ title: string; url: string }>;
  outcomes: Outcome[];
}

type Outcome = {
  code: string;
  text: string;
  criteria: Array<{ letter: string; text: string }>;
};

// Los RA en tus README son `- RA6: texto` y sus criterios `- a) texto`
// (anidados bajo un `- CCEE:`). En la guía vienen como lista numerada
// `1.`…`9.`: el orden es el oficial del RD 405/2023, así que se rotula como
// RA1..RA9 — si algún día dejas de numerarlos en ese orden, avisad y lo ajusto.
const RE_RA_LISTA = /^[-*]\s*\**(RA\d+)\**\s*[:：]?\s*(.*)$/i;
const RE_RA_NUMERADA = /^\s*(\d+)[.)]\s+(.*)$/;
const RE_CRITERIO = /^\s*[-*]\s*\**([a-z])\)\s*\**(.*)$/i;

/**
 * Extrae las tres secciones que interesan del README. Solo se lee lo que hay:
 * si el profesor cambia el orden o añade secciones, esto sigue funcionando
 * mientras respete los títulos habituales (`## Contenido`, `## Proyecto
 * integrador`, `## Contenido en YouTube`).
 */
export function parseReadme(markdown: string): ReadmeParseado {
  const lineas = markdown.split("\n");
  const title = /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? null;

  const contents: ReadmeParseado["contents"] = [];
  const projects: ReadmeParseado["projects"] = [];
  const videos: ReadmeParseado["videos"] = [];
  const outcomes: Outcome[] = [];

  let seccion: "contenidos" | "proyectos" | "videos" | "outcomes" | null = null;

  for (const linea of lineas) {
    const encabezado = /^##\s+(.+)$/.exec(linea.trim());
    if (encabezado) {
      const titulo = encabezado[1].toLowerCase();
      seccion = titulo.includes("proyecto integrador")
        ? "proyectos"
        : titulo.includes("youtube") || titulo.includes("vídeo") || titulo.includes("video")
          ? "videos"
          : titulo.includes("resultados de aprendizaje")
            ? "outcomes"
            : titulo.includes("contenido")
              ? "contenidos"
              : null;
      continue;
    }
    if (!seccion) continue;

    // RA y criterios: se devuelven literal, sin interpretar — el que evalúa
    // eres tú y tus textos son los que mandan.
    if (seccion === "outcomes") {
      const ra = RE_RA_LISTA.exec(linea);
      if (ra) {
        outcomes.push({
          code: ra[1].toUpperCase(),
          text: ra[2].trim(),
          criteria: [],
        });
        continue;
      }
      const criterio = RE_CRITERIO.exec(linea);
      if (criterio && outcomes.length > 0) {
        outcomes[outcomes.length - 1].criteria.push({
          letter: criterio[1].toLowerCase(),
          text: criterio[2].trim(),
        });
        continue;
      }
      const numerada = RE_RA_NUMERADA.exec(linea);
      if (numerada) {
        outcomes.push({
          code: `RA${numerada[1]}`,
          text: numerada[2].trim(),
          criteria: [],
        });
      }
      continue;
    }

    for (const m of linea.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
      const [, texto, url] = m;
      if (seccion === "videos") {
        if (/youtu/.test(url)) videos.push({ title: texto, url });
      } else if (/^https?:/.test(url)) {
        // Enlaces absolutos en secciones de contenido: son proyectos.
        if (seccion === "proyectos") projects.push({ name: texto, url });
      } else if (seccion === "contenidos" && url.endsWith(".md")) {
        contents.push({ path: url.replace(/^\.\//, ""), title: texto });
      }
    }
  }

  return { title, contents, projects, videos, outcomes };
}
