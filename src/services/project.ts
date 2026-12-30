// Servicio de proyectos: la ficha de un proyecto integrador de UNA llamada.
//
// El porqué: "explícame el proyecto" costaba get_unit → list_documents →
// search → read para recomponer a trozos lo que aquí sale de golpe: README
// (para resumir la arquitectura) y esqueleto real del repo (soluciones,
// proyectos .csproj, documentación). Los proyectos NO se configuran: son
// los descubiertos de la sección «Proyecto integrador» de tus README.
import { listSources } from "./discovery";
import { normalizarTexto } from "../domain/paths";
import { listDocuments } from "./tree";
import { cargarReadme } from "./unit";
import { readFile } from "./read";

export interface ProjectParams {
  /** Id ("tiendadawweb-netcore"), nombre o fragmento ("tiendadawweb"). */
  project: string;
}

export interface ProjectFicha {
  id: string;
  repo: string;
  name: string;
  url: string;
  /** Unidades calificadas de las que se enlaza ("dwes-UD03"). */
  units: string[];
  readme: {
    title: string | null;
    url: string;
    totalLines: number;
    truncated: boolean;
    nextOffset: number | null;
    content: string;
  };
  structure: {
    /** Carpetas de primer nivel (para ver la organización de un vistazo). */
    folders: string[];
    /** Soluciones (.sln/.slnx). */
    solutions: string[];
    /** Proyectos .csproj (hasta un tope: en repos grandes es mucha ruta). */
    projects: string[];
    /** Ficheros de documentación (doc/, docs/, *.md en la raíz). */
    docs: string[];
  };
}

export type ProjectResult =
  | {
      ok: true;
      /** Todos los proyectos descubiertos, por si el nombre era ambiguo. */
      available: string[];
      project: ProjectFicha | null;
      /** Encajes cuando el nombre no apuntaba a uno solo. */
      matches: Array<{ id: string; name: string; units: string[] }>;
    }
  | { ok: false; error: string };

const LIMITE_RUTAS = 40;

/** Esqueleto del repo a partir de su árbol: sin volcar cientos de rutas. */
function estructura(tree: Array<{ path: string; type: string }>): ProjectFicha["structure"] {
  const carpetas = new Set<string>();
  const soluciones: string[] = [];
  const csproj: string[] = [];
  const docs: string[] = [];

  for (const item of tree) {
    if (item.type === "dir") {
      // Solo primer nivel (una barra, la que cierra la carpeta): la
      // profundidad completa es ruido para una ficha.
      if ((item.path.match(/\//g) ?? []).length === 1) carpetas.add(item.path);
      continue;
    }
    const lower = item.path.toLowerCase();
    if (/\.(slnx?)$/.test(lower)) soluciones.push(item.path);
    else if (lower.endsWith(".csproj")) csproj.push(item.path);
    else if (lower.endsWith(".md") && !item.path.includes("/")) docs.push(item.path);
    else if (/^(doc|docs)\//.test(lower)) docs.push(item.path);
  }

  return {
    folders: [...carpetas].sort(),
    solutions: soluciones.sort(),
    projects: csproj.slice(0, LIMITE_RUTAS).sort(),
    docs: docs.slice(0, LIMITE_RUTAS).sort(),
  };
}

export async function getProject(params: ProjectParams): Promise<ProjectResult> {
  const { sources } = await listSources();
  const proyectos = sources.filter((s) => s.kind === "project");
  if (proyectos.length === 0) {
    return {
      ok: false,
      error:
        "No hay proyectos descubiertos hoy. Aparecen en list_sources cuando " +
        "los README enlazan un repositorio en su sección «Proyecto integrador».",
    };
  }

  const disponible = proyectos.map((p) => p.id);
  const buscado = normalizarTexto(params.project);
  if (!buscado) {
    return { ok: false, error: `Proyecto vacío. Disponibles: ${disponible.join(", ")}` };
  }

  // Igualdad exacta con id/nombre/repo primero; si no, fragmento.
  const exacto =
    proyectos.find((p) => normalizarTexto(p.id) === buscado) ??
    proyectos.find((p) => normalizarTexto(p.name) === buscado) ??
    proyectos.find((p) => normalizarTexto(p.repo) === buscado);
  const encajes = exacto
    ? [exacto]
    : proyectos.filter(
        (p) =>
          normalizarTexto(p.id).includes(buscado) ||
          normalizarTexto(p.name).includes(buscado) ||
          normalizarTexto(p.repo).includes(buscado),
      );

  if (encajes.length === 0) {
    return {
      ok: false,
      error: `No hay ningún proyecto con "${params.project}". Disponibles: ${disponible.join(", ")}`,
    };
  }
  if (encajes.length > 1) {
    return {
      ok: true,
      available: disponible,
      project: null,
      matches: encajes.map((p) => ({ id: p.id, name: p.name, units: p.units ?? [] })),
    };
  }

  const elegido = encajes[0];

  // README parseado (título) + contenido literal (para resumir arquitectura).
  const cargado = await cargarReadme(elegido.id);
  if (!cargado.ok) return cargado;

  // Árbol real: de ahí sale el esqueleto. Si la fuente no está indexada aún,
  // list_documents ya se apoya en el árbol vivo de GitHub.
  const arbol = await listDocuments(elegido.id);
  if (!arbol.ok) return arbol;

  // El README entero con su URL de cita (truncado como read: el agente pide
  // el siguiente trozo con nextOffset si lo necesita).
  const leido = await readFile({ sourceId: elegido.id, path: "README.md" });
  if (!leido.ok) return leido;

  return {
    ok: true,
    available: disponible,
    project: {
      id: elegido.id,
      repo: elegido.repo,
      name: elegido.name,
      url: elegido.url,
      units: elegido.units ?? [],
      readme: {
        title: cargado.parsed.title,
        url: leido.url,
        totalLines: leido.totalLines,
        truncated: leido.truncated,
        nextOffset: leido.nextOffset,
        content: leido.content,
      },
      structure: estructura(arbol.tree),
    },
    matches: [],
  };
}
