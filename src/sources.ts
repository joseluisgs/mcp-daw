// Configuración de fuentes docentes expuestas por el servidor MCP.
//
// Por qué existe un único fichero: es la lista blanca de "sources" que manda
// sobre todo lo demás (list_sources, search, read). Ninguna herramienta puede
// leer nada que no esté declarado aquí.
//
// Todo lo que se repite se define una sola vez arriba (usuario, año, nombre del
// módulo) y de ahí se derivan repos, URLs y patrones. Cambiar de módulo o de
// curso es cambiar una constante, no buscar y reemplazar en todo el fichero.

// Usuario de GitHub del que proceden todas las fuentes (públicas y de mi propiedad).
export const OWNER = "joseluisgs";

// Curso y año vigente. Al empezar curso académico nuevo se cambia este valor
// (y MODULE más abajo si procede); nada más. Así no se exponen apuntes de
// cursos anteriores por error.
export const ACADEMIC_YEAR = "2026-2027";
export const COURSE = "2DAW";

// Nombre base del módulo en GitHub: de aquí salen las guías y las unidades
// (DWES = Desarrollo Web en Entornos Servidor). Si el módulo cambia de nombre
// o se añade el de 1º, se toca aquí.
export const MODULE = "DesarrolloWebEntornosServidor";

// Patrón de nombre que uso al publicar guías y unidades:
//   <OWNER>/<MODULE>-##-YYYY-YYYY   (## = 00 guía, 01..05 unidades)
// Se construye desde las constantes para que el autodescubrimiento (paso 6)
// use exactamente el mismo criterio que esta lista, y no otro. Incluye el
// owner porque los repos completos se identifican como "owner/repo".
export const UD_REPO_PATTERN = new RegExp(
  `^${OWNER}/${MODULE}-(\\d{2})-(\\d{4})-(\\d{4})$`,
);

// Repo de presentaciones (Slidev): una carpeta por módulo. El módulo de 2º es
// DWES; el de 1º se identifique cuando se pasen las fuentes.
export const SLIDES_REPO = `${OWNER}/slidev-presentaciones-${ACADEMIC_YEAR}`;
export const SLIDES_PATH = "DWES";

// helpers derivados -------------------------------------------------------

/** Repo completo ("owner/repo") de la guía o de una unidad concreta. */
export function udRepo(unitNumber: string): string {
  return `${OWNER}/${MODULE}-${unitNumber}-${ACADEMIC_YEAR}`;
}

/** URL web de la guía o de una unidad concreta. */
export function udUrl(unitNumber: string): string {
  return ghUrl(udRepo(unitNumber));
}

/** Repo completo de un proyecto (los proyectos no siguen patrón de módulo). */
export function projectRepo(name: string): string {
  return `${OWNER}/${name}`;
}

/** URL web de cualquier repo. */
export function ghUrl(repo: string): string {
  return `https://github.com/${repo}`;
}

// tipos -------------------------------------------------------------------

export type SourceKind = "guide" | "notes" | "slides" | "project";

export interface Source {
  /** Identificador estable, usado por las demás herramientas como parámetro. */
  id: string;
  kind: SourceKind;
  course: string;
  /** Nombre legible para el agente. */
  name: string;
  /** Repositorio completo "owner/repo". */
  repo: string;
  /** Subcarpeta dentro del repo (solo presentaciones Slidev). */
  path?: string;
  /**
   * Unidades a las que pertenece el material (UD01..UD05). Es una lista y no un
   * único valor porque un mismo repo puede dar servicio a varias unidades:
   * TiendaDawApi-NetCore es el proyecto de la UD02 y a la vez contiene el
   * cliente Blazor de la UD04. Este campo es el que permite acotar search por
   * unidad sin traer material de una unidad superior.
   */
  units?: string[];
  url: string;
}

// lista de fuentes --------------------------------------------------------

// Nota sobre los "proyectos integradores": la lista de proyectos recomendados
// por unidad vive en el README de cada UD (decisión del profesor). Aquí solo
// se declara qué repos son exposables; quién recomienda cuál es el README.
// UD01 no tiene proyecto integrador: el agente no debe proponer ninguno.

export const SOURCES: Source[] = [
  // --- Guía de la asignatura (índice, RA, vídeos, evaluación) ---
  {
    id: "dwes-00",
    kind: "guide",
    course: COURSE,
    name: "Guía DWES — índice y evaluación",
    repo: udRepo("00"),
    url: udUrl("00"),
  },

  // --- Apuntes por unidad (markdown numerado + soluciones + prácticas) ---
  {
    id: "dwes-01",
    kind: "notes",
    course: COURSE,
    units: ["UD01"],
    name: "UD01 — Introducción al desarrollo de software en servidor",
    repo: udRepo("01"),
    url: udUrl("01"),
  },
  {
    id: "dwes-02",
    kind: "notes",
    course: COURSE,
    units: ["UD02"],
    name: "UD02 — Desarrollo de servicios web en .NET",
    repo: udRepo("02"),
    url: udUrl("02"),
  },
  {
    id: "dwes-03",
    kind: "notes",
    course: COURSE,
    units: ["UD03"],
    name: "UD03 — Desarrollo de páginas web dinámicas en .NET",
    repo: udRepo("03"),
    url: udUrl("03"),
  },
  {
    id: "dwes-04",
    kind: "notes",
    course: COURSE,
    units: ["UD04"],
    name: "UD04 — Aplicaciones web híbridas y componentes de servidor en .NET",
    repo: udRepo("04"),
    url: udUrl("04"),
  },
  {
    id: "dwes-05",
    kind: "notes",
    course: COURSE,
    units: ["UD05"],
    name: "UD05 — Desarrollo de servicios web en JVM",
    repo: udRepo("05"),
    url: udUrl("05"),
  },

  // --- Presentaciones (Slidev en markdown, también son material de consulta) ---
  {
    id: "slides-dwes",
    kind: "slides",
    course: COURSE,
    name: `Presentaciones ${MODULE} (${ACADEMIC_YEAR}) — Slidev`,
    repo: SLIDES_REPO,
    path: SLIDES_PATH,
    url: ghUrl(`${SLIDES_REPO}/tree/main/${SLIDES_PATH}`),
  },

  // --- Proyectos de referencia (lista explícita; no siguen patrón de módulo) ---
  // Excluido a petición: TiendaDawApi-Messaging-RabbitMQ-NetCore (avanzado).
  {
    id: "tienda-web",
    kind: "project",
    course: COURSE,
    name: "Tienda Daw Web (.NET) — proyecto web dinámico",
    repo: projectRepo("TiendaDawWeb-NetCore"),
    units: ["UD03"],
    url: ghUrl(projectRepo("TiendaDawWeb-NetCore")),
  },
  {
    id: "tienda-api",
    kind: "project",
    course: COURSE,
    name: "Tienda Daw API (.NET) — servicios web REST",
    repo: projectRepo("TiendaDawApi-NetCore"),
    // Sirve a dos unidades: la UD02 (proyecto integrador de servicios) y la
    // UD04, que toma de aquí el cliente Blazor (TiendaApi.Clients/ClientBlazor).
    units: ["UD02", "UD04"],
    url: ghUrl(projectRepo("TiendaDawApi-NetCore")),
  },
  {
    id: "tienda-api-cqrs",
    kind: "project",
    course: COURSE,
    name: "Tienda Daw API CQRS (MediatR)",
    repo: projectRepo("TiendaDawApi-Cqrs-MediatR-NetCore"),
    units: ["UD02"],
    url: ghUrl(projectRepo("TiendaDawApi-Cqrs-MediatR-NetCore")),
  },
  {
    id: "tienda-api-gateway",
    kind: "project",
    course: COURSE,
    name: "Tienda Daw API — microservicios con API Gateway",
    repo: projectRepo("TiendaDawApi-MicroServices-ApiGateway-NetCore"),
    units: ["UD02"],
    url: ghUrl(projectRepo("TiendaDawApi-MicroServices-ApiGateway-NetCore")),
  },
  {
    id: "tienda-api-spring",
    kind: "project",
    course: COURSE,
    name: "Tienda Daw API (Spring Boot / JVM)",
    repo: projectRepo("TiendaDawApi-SpringBoot"),
    units: ["UD05"],
    url: ghUrl(projectRepo("TiendaDawApi-SpringBoot")),
  },
  {
    id: "aulachat",
    kind: "project",
    course: COURSE,
    name: "AulaChatNet — chat de aula (Blazor)",
    repo: projectRepo("AulaChatNet"),
    units: ["UD04"],
    url: ghUrl(projectRepo("AulaChatNet")),
  },
];

// El proyecto "Cliente web de la Tienda" (UD04) es una subcarpeta del repo
// TiendaApi-NetCore, no un repo aparte: se expone como parte de tienda-api y
// el agente lo localiza con list_documents/read sobre esa fuente.
