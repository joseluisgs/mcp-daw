// Autodescubrimiento de fuentes: aquí salen las unidades y los proyectos que
// existen de verdad.
//
// Por qué existe: el material cambia cada vez que el profesor publica una
// unidad nueva, añade un proyecto integrador o borra algo. Si el inventario
// estuviera escrito a mano, mentiría con el tiempo. La regla de seguridad no
// está aquí: está en el PATRÓN de fuentes.json — solo se descubren repos que
// cumplan <owner>/<repo>-##-AAAA-AAAA. Lo que no cumple patrón, no existe.
//
// Coste: una llamada paginada a la API de GitHub (cuota) más una descarga por
// README (raw, sin cuota) para los proyectos. Todo cacheado en KV: cada TTL
// se repite una vez, ni más.
import {
  ACADEMIC_YEAR,
  ghUrl,
  MODULES,
  moduleRepo,
  OWNER,
  SLIDES_REPO,
  udRepoPattern,
  type ModuleSpec,
  type Source,
  type SourceKind,
} from "../sources";
import { parseReadme } from "../domain/readme";
import { cacheGetJson, cachePutJson, cacheKeys, ttls } from "../infra/cache";
import { apiHeaders, fetchRawFile } from "../infra/github";

// GitHub devuelve hasta 100 repos por página; el tope de páginas es una
// red de seguridad para no girar sin fin si algo falla.
const POR_PAGINA = 100;
const MAX_PAGINAS = 10;

export interface ListSourcesParams {
  course?: string;
  kind?: SourceKind;
}

export interface ListSourcesResult {
  academicYear: string;
  sources: Source[];
}

/**
 * Separa, dentro de un módulo, la guía (00) de las unidades (01..) a partir
 * de los repos completos que cumplan su patrón. Puro y sin red: es la pieza
 * que se testea sin GitHub.
 */
export function clasificarRepos(
  repos: string[],
  module: ModuleSpec,
): { guia: boolean; unidades: string[] } {
  const patron = udRepoPattern(module);
  const unidades = new Set<string>();
  let guia = false;
  for (const repo of repos) {
    const encaje = patron.exec(repo);
    if (!encaje) continue;
    if (encaje[1] === "00") guia = true;
    else unidades.add(encaje[1]);
  }
  return { guia, unidades: [...unidades].sort() };
}

/**
 * Construye las fuentes base (guías, unidades y transparencias) a partir de
 * los repos que existen. Exportada para los tests: con una lista de nombres
 * falsos se prueba todo el descubrimiento sin tocar la red.
 */
export function construirFuentes(repos: string[]): Source[] {
  const existe = (repo: string) => repos.includes(repo);
  const fuentes: Source[] = [];

  for (const modulo of MODULES) {
    const { guia, unidades } = clasificarRepos(repos, modulo);

    if (guia) {
      const repo = moduleRepo(modulo, "00");
      fuentes.push({
        id: `${modulo.id}-00`,
        kind: "guide",
        course: modulo.course,
        name: `Guía ${modulo.code} — índice y evaluación`,
        repo,
        url: ghUrl(repo),
      });
    }

    for (const numero of unidades) {
      const repo = moduleRepo(modulo, numero);
      fuentes.push({
        id: `${modulo.id}-${numero}`,
        kind: "notes",
        course: modulo.course,
        // Calificada con el módulo ("dwes-UD03"): es el mismo formato que se
        // acepta como parámetro en search/get_unit, y así una fila del índice
        // jamás puede confundirse con la UD03 de otro módulo (la fuga que
        // obligó a calificar los datos, ver test de regresión en search).
        units: [`${modulo.id}-UD${numero}`],
        // El nombre legible es el del repo: lo escribió él al publicarlo, no
        // hay que mantener una lista de títulos aparte.
        name: repo.replace(`${OWNER}/`, ""),
        repo,
        url: ghUrl(repo),
      });
    }

    // Las presentaciones son una carpeta del repo de transparencias: solo se
    // lista si el repo existe (si este año no las hay, no se promete nada).
    if (SLIDES_REPO && existe(SLIDES_REPO)) {
      fuentes.push({
        id: `slides-${modulo.id}`,
        kind: "slides",
        course: modulo.course,
        name: `Presentaciones ${modulo.code} (${ACADEMIC_YEAR}) — Slidev`,
        repo: SLIDES_REPO,
        // La carpeta dentro del repo de transparencias es el código del módulo.
        path: modulo.code,
        url: ghUrl(`${SLIDES_REPO}/tree/main/${modulo.code}`),
      });
    }
  }

  return fuentes;
}

/**
 * Proyectos de referencia: NO se configuran. Se leen de la sección
 * «Proyecto integrador» del README de cada guía y unidad — que es donde el
 * profesor los escribe. Si en un README no los pone, ese módulo no tiene
 * proyectos para el servidor.
 *
 * Solo se aceptan repos de GitHub del propio owner: enlaces a otros autores
 * o a otras webs se ignoran (la whitelist manda).
 */
export async function descubrirProyectos(base: Source[]): Promise<Source[]> {
  const proyectos = new Map<string, Source>();

  const candidatas = base.filter((s) => s.kind === "guide" || s.kind === "notes");
  await Promise.all(
    candidatas.map(async (fuente) => {
      // main y master sin gastar cuota de API (raw no la consume); el 404 de
      // una rama no es un error: se prueba la otra.
      const readme =
        (await fetchRawFile(fuente.repo, "main", "README.md")) ??
        (await fetchRawFile(fuente.repo, "master", "README.md"));
      if (!readme) return;

      const { projects } = parseReadme(readme);
      for (const proyecto of projects) {
        const repo = repoDeUrl(proyecto.url);
        if (!repo) continue; // no es un repo de GitHub
        if (!proyectos.has(repo)) {
          proyectos.set(repo, {
            id: repo.replace(`${OWNER}/`, "").toLowerCase(),
            kind: "project",
            course: fuente.course,
            name: proyecto.name,
            repo,
            // Hereda la unidad calificada de la guía/unidad que lo enlaza
            // ("dwes-UD03"). Si otro módulo enlaza el mismo repo, se
            // acumula su unidad: el proyecto queda disponible para el
            // filtro de unidad de los dos módulos, sin caso borde.
            units: [fuente.units?.[0]].filter((u): u is string => !!u),
            url: ghUrl(repo),
          });
        } else {
          // El mismo proyecto enlazado por otra unidad: acumular la unidad
          // (un repo puede servir a varias, p.ej. API + cliente Blazor).
          const ya = proyectos.get(repo)!;
          const unidad = fuente.units?.[0];
          if (unidad && !ya.units?.includes(unidad)) {
            ya.units = [...(ya.units ?? []), unidad];
          }
        }
      }
    }),
  );

  // Orden estable por id para que la lista no cambie de orden entre pasadas.
  return [...proyectos.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** Extrae "owner/repo" de una URL de GitHub; null si no lo es o es de otro owner. */
export function repoDeUrl(url: string): string | null {
  const encaje = /^https?:\/\/github\.com\/([^/]+)\/([^/#?]+)/.exec(url.trim());
  if (!encaje) return null;
  const [, owner, repo] = encaje;
  if (owner.toLowerCase() !== OWNER.toLowerCase()) return null;
  return `${owner}/${repo}`;
}

/** Todos los repos del owner (paginado). Devuelve "owner/repo" completos. */
async function fetchOwnerRepos(): Promise<string[]> {
  const repos: string[] = [];
  for (let page = 1; page <= MAX_PAGINAS; page++) {
    const res = await fetch(
      `https://api.github.com/users/${OWNER}/repos?per_page=${POR_PAGINA}&page=${page}&type=owner`,
      { headers: apiHeaders() },
    );
    if (res.status === 403 || res.status === 429) {
      throw new Error(
        "GitHub ha limitado las peticiones (rate limit) al descubrir las fuentes. " +
          "Inténtalo de nuevo en unos minutos.",
      );
    }
    if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`);

    const datos = (await res.json()) as Array<{ name?: string }>;
    repos.push(...datos.map((d) => d.name).filter((n): n is string => !!n));
    if (datos.length < POR_PAGINA) break;
  }
  return repos.map((name) => `${OWNER}/${name}`);
}

async function descubrir(): Promise<Source[]> {
  const repos = await fetchOwnerRepos();
  const base = construirFuentes(repos);
  const proyectos = (await descubrirProyectos(base)).filter((p) =>
    // Existencia también para proyectos: si el repo se borra, la entrada
    // muere con él (la lista de repos ya está en mano, cuesta cero).
    repos.includes(p.repo),
  );
  const fuentes = [...base, ...proyectos];
  await cachePutJson(cacheKeys.sources, fuentes, ttls.sources);
  return fuentes;
}

/**
 * Lista blanca efectiva (con caché): todo lo descubrierto. Es la única
 * puerta a las fuentes: read, search, get_unit y list_documents resuelven
 * contra aquí.
 */
export async function listSources(
  params: ListSourcesParams = {},
): Promise<ListSourcesResult> {
  const cacheada = await cacheGetJson<Source[]>(cacheKeys.sources);
  const fuentes = cacheada ?? (await descubrir());

  const filtradas = fuentes.filter(
    (source) =>
      (params.course === undefined || source.course === params.course) &&
      (params.kind === undefined || source.kind === params.kind),
  );
  return { academicYear: ACADEMIC_YEAR, sources: filtradas };
}

/** Fuente por id, con la lista descubierta. */
export async function findSource(id: string): Promise<Source | undefined> {
  const { sources } = await listSources();
  return sources.find((s) => s.id === id);
}
