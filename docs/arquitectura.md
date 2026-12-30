# Arquitectura del servidor MCP-DAW

> Apuntes técnicos del proyecto `mcp-daw`: qué hay dentro, cómo funciona cada
> herramienta, cómo se indexa el material y **cuándo y cómo se actualiza** lo que
> ve el agente. Escrito para quien quiera entender la máquina por dentro —
> sin importar si la usa solo para estudiar o para tocar el código.
>
> El servidor está desplegado en
> `https://mcp-daw.joseluisgs.workers.dev/mcp` y el código fuente vive en
> [github.com/joseluisgs/mcp-daw](https://github.com/joseluisgs/mcp-daw).

---

## 1. Visión general

El servidor es un **Worker de Cloudflare** que habla **MCP (JSON-RPC sobre
HTTP)** en `/mcp`. No guarda sesión de nada: cada petición construye un servidor
nuevo, así que no hacen falta Durable Objects.

- **Entrada**: `POST /mcp` con un mensaje JSON-RPC (`tools/list`, `tools/call`).
- **Salida**: JSON con el resultado de la herramienta llamada.
- **De dónde sale el contenido**: del **autodescubrimiento de fuentes**
  (`fuentes.json` + patrones de nombre en GitHub) y de **GitHub** (árboles,
  metadatos y ficheros originales), con la verdad en **D1** (SQLite con búsqueda
  de texto completo) y una **caché en KV**.

```mermaid
flowchart LR
    A["Asistente de IA<br/>Claude · ChatGPT · OpenCode · Copilot"] -->|"JSON-RPC sobre HTTP<br/>POST /mcp"| B["Worker Cloudflare<br/>src/index.ts"]
    B --> C["createMcpHandler<br/>servidor nuevo por petición"]
    C --> D["src/server.ts<br/>registro de herramientas"]
    D --> E["src/tools/*<br/>las 11 herramientas"]
    E --> F[("D1 + FTS5<br/>verdad: índice · árboles · novedades")]
    E --> KVc[("KV<br/>caché con TTL")]
    KVc -.->|"fallo o caducó"| F
    E --> G["GitHub API<br/>descubrimiento · árboles · metadatos"]
    E --> H["raw.githubusercontent.com<br/>ficheros originales"]
```

**Regla de oro**: las herramientas **leen, nunca inventan**. Todo lo que devuelven
sale literalmente de los repos del profesor o de la configuración `fuentes.json`.

---

## 2. Arquitectura interna por capas

El diseño sigue el mismo criterio que los proyectos de clase (TiendaDawApi,
AulaChatNet): **capas con una responsabilidad cada una**, sin que las de arriba
se salten a las de abajo, y con el dominio (modelos y reglas) en el centro.

```mermaid
flowchart TD
    subgraph L1["Capa 1 · Transporte"]
        A1["src/index.ts<br/>router: /mcp · /reindex · / · 404 · cron"]
        A2["createMcpHandler (agents/mcp)<br/>un servidor MCP nuevo por petición"]
    end

    subgraph L2["Capa 2 · Herramientas (API pública del servidor)"]
        B1["list_sources"]
        B2["get_unit"]
        B3["get_module"]
        B4["list_outcomes"]
        B5["list_documents"]
        B6["search"]
        B7["read"]
        B8["list_updates"]
        B9["get_practice"]
        B10["get_project"]
        B11["get_assessment"]
    end

    subgraph L3["Capa 3 · Servicios (lógica de negocio)"]
        C1["DiscoveryService<br/>autodescubre fuentes"]
        C2["UnitService<br/>README de unidad parseado"]
        C3["ModuleService<br/>resumen de módulo y RA"]
        C4["TreeService<br/>árbol de documentos"]
        C5["SearchService<br/>consulta el índice + ranking"]
        C6["ReadService<br/>descarga, recorta y cita"]
        C7["UpdateService<br/>novedades"]
        C8["IndexerService<br/>reindexado, purga y auto"]
        C9["PracticeService<br/>enunciado de prácticas"]
        C10["ProjectService<br/>ficha de proyectos"]
        C11["AssessmentService<br/>kit de evaluación"]
    end

    subgraph L4["Capa 4 · Motor de indexación"]
        D1["RepoScanner<br/>árbol → manifiesto de ficheros"]
        D2["ContentClassifier<br/>extensión + contenido → tipo"]
        D3["Extractores<br/>Markdown · Slidev · Código"]
    end

    subgraph L5["Capa 5 · Dominio (modelos y reglas)"]
        E1["Source · TreeEntry · DocInput"]
        E2["resolveUnit: unidades calificadas"]
        E3["parseReadme: contenidos · proyectos · RA"]
        E4["paths: normalizar texto · carpetas de soluciones"]
    end

    subgraph L6["Capa 6 · Infraestructura (adaptadores)"]
        F1["github.ts<br/>API + raw + token"]
        F2["d1.ts<br/>verdad: FTS5 · trees · updates"]
        F3["cache.ts<br/>caché: TTL · cache-aside"]
        F4["fuentes.json + sources.ts<br/>configuración y patrones"]
    end

    L1 --> L2
    L2 --> L3
    L3 --> L4
    L3 --> L5
    L4 --> L5
    L3 --> L6
    L5 --> F4
```

### 2.1 Inventario de componentes

| Componente | Capa | Fichero | Responsabilidad |
| --- | --- | --- | --- |
| Router | 1 | `src/index.ts` | Enruta `/mcp`, `POST /reindex`, `/` (health), 404 y el `scheduled` del cron |
| Handler MCP | 1 | `agents/mcp/server` | JSON-RPC, `tools/list` y `tools/call`; fabrica el servidor por petición |
| Herramientas | 2 | `src/tools/*.ts` | Validan entrada (Zod), descripción para el agente, devuelven JSON |
| DiscoveryService | 3 | `src/services/discovery.ts` | Autodescubre guías, unidades, transparencias y proyectos (`list_sources`) |
| UnitService | 3 | `src/services/unit.ts` | Descarga y parsea el README de una unidad (`get_unit`) |
| ModuleService | 3 | `src/services/module.ts` | Resumen de un módulo y RA (`get_module`, `list_outcomes`) |
| TreeService | 3 | `src/services/tree.ts` | Devuelve el árbol de una fuente con el tipo de cada entrada |
| SearchService | 3 | `src/services/search.ts` | Tokeniza la consulta, consulta la FTS5 de D1 y ordena resultados |
| ReadService | 3 | `src/services/read.ts` | Descarga el original, recorta por líneas y añade metadatos de citación |
| UpdateService | 3 | `src/services/updates.ts` | Devuelve las novedades registradas por el reindexado |
| IndexerService | 3 | `src/services/indexer.ts` | Orquesta el reindexado incremental, la purga y el auto-reindexado |
| RepoScanner | 4 | `src/indexer/scanner.ts` | Árbol de GitHub → manifiesto de ficheros con SHA |
| ContentClassifier | 4 | `src/indexer/classifier.ts` | Decide el tipo de cada fichero por **extensión y contenido**, nunca por nombre de carpeta |
| Extractores | 4 | `src/indexer/extract/*.ts` | Saca el texto indexable y trocea según el tipo (ver §3) |
| Tokenizador (consultas) | 3 | `src/services/search.ts` (`tokenize`) | Normaliza la consulta: minúsculas, sin acentos, sin palabras vacías. **El tokenizado del índice lo hace FTS5** — no se reinventa el motor |
| Dominio | 5 | `src/domain/*.ts` | Resolución de unidades, parseo de README, extensiones: reglas compartidas |
| Cliente de GitHub | 6 | `src/infra/github.ts` | API (con token si lo hay) y `raw.githubusercontent.com` |
| D1Store | 6 | `src/infra/d1.ts` | La verdad: FTS5, árboles con SHA, metadatos y novedades |
| KvStore | 6 | `src/infra/cache.ts` | Caché con TTL y patrón cache-aside (auto-invalidación por SHA) |
| Configuración | 5/6 | `fuentes.json` + `src/sources.ts` | Módulos, curso y año; tipos y patrones de nombre |

**Regla entre capas**: una capa solo puede hablar con la de inmediatamente
inferior o con las suyas. Las herramientas (2) no tocan D1 ni KV directamente:
pasan por los servicios (3), que a su vez usan los adaptadores (6). El dominio
(5) no depende de nadie.

---

## 3. Motor de indexación

### 3.1 Pipeline

```mermaid
flowchart TD
    T["Disparo del reindexado<br/>cron · GitHub Actions · auto en el Worker · POST /reindex"] --> S["RepoScanner<br/>git/trees por repo (una llamada)"]
    S --> X{"SHA del fichero<br/>¿ha cambiado?"}
    X -->|"no"| N["no se descarga nada"]
    X -->|"sí o es nuevo"| D["descarga el original de raw.githubusercontent"]
    X -->|"ya no existe"| B["se purga del índice"]
    D --> K["ContentClassifier<br/>extensión + contenido"]
    K -->|"markdown prosa"| M["MarkdownExtractor"]
    K -->|"presentación slidev"| P["SlidevExtractor"]
    K -->|"código"| C["CodeExtractor"]
    K -->|"binario"| I["BinarySkipper<br/>se registra, no se indexa"]
    M --> CH["trozos por títulos ##"]
    P --> CH2["un trozo por diapositiva"]
    C --> SY["estructura:<br/>ruta + símbolos + comentarios"]
    CH --> W["se escribe en la verdad"]
    CH2 --> W
    SY --> W
    W --> KVK[("D1<br/>docs + docs_fts + trees + updates")]
    N --> META
    B --> META
    W --> META["marca de tiempo en meta"]
```

### 3.2 Qué se indexa — por tipo de contenido, no por carpeta

**Principio clave**: el clasificador decide por **extensión y contenido** del
fichero, **nunca por el nombre de la carpeta**. Así funciona con las carpetas
que existen hoy (`doc`, `ejemplos`, `soluciones`, `practicas`…) y con cualquier
carpeta nueva que se añada mañana, sin tocar código.

| Contenido | Dónde vive | ¿Se indexa? | Cómo |
| --- | --- | --- | --- |
| Apuntes de la unidad (`*.md`) | repo de la unidad | ✅ | prosa troceada por `##` |
| README de la unidad | repo de la unidad | ✅ | prosa + secciones parseadas por `get_unit` |
| Documentación (`*.md` en cualquier carpeta) | cualquier carpeta | ✅ | prosa por `##` |
| Ejemplos y soluciones (`soluciones/`, `ejemplos/`, `practicas/`) | cualquier carpeta | ✅ | **estructura**: rutas + símbolos + comentarios (los `*.md` de la carpeta, como prosa) |
| Código fuente de proyectos (`.cs`, `.java`, `.ts`…) | repo de proyecto | ✅ | rutas + símbolos + comentarios |
| README y documentación de proyectos | repo de proyecto | ✅ | prosa |
| Transparencias Slidev (`DWES/UDxx.md`) | repo de presentaciones | ✅ | markup limpio, un trozo por diapositiva |
| PDF de `presentaciones/` | repo de la unidad | ❌ | binario; su gemelo en Slidev sí está indexado |
| Imágenes, ZIP, binarios | cualquier sitio | ❌ | se registran en el árbol como `binary` |
| `bin/`, `obj/`, `node_modules/`, `.git` | cualquier sitio | ❌ | basura de build, ni se registran |

### 3.3 Extractores

| Extractor | Entrada | Qué produce |
| --- | --- | --- |
| **MarkdownExtractor** | cualquier `*.md` de prosa | título = primer `##`; trozos = secciones; texto limpio |
| **SlidevExtractor** | `*.md` de Slidev | tira frontmatter YAML, etiquetas HTML y componentes Vue; conserva el texto visible; trozos = diapositivas (`---`) |
| **CodeExtractor** | ficheros de código | ruta, **símbolos** (clases, interfaces, métodos) y **comentarios** (que sí son prosa). No guarda el cuerpo de las líneas |

El **código nunca se tokeniza como prosa**: saldría ruido (`var`, `public`,
`new`) y no respondería a lo que busca un alumno. En cambio, `PedidoRepository`
o un comentario del profesor sí son hallazgos valiosos.

### 3.4 Tokenización, ranking y unidades calificadas

- **Normalización de la consulta** (en `search`): minúsculas, sin acentos y sin
  palabras vacías del español. El tokenizado del índice **lo hace FTS5**
  (también pliega acentos y mayúsculas): no se reimplementa el motor.
- **Ranking de `search`**: coincidencia en **título** > en **prosa** > en
  **símbolo** de código. Los filtros `unit` y `kind` se aplican **antes** de
  ordenar, en el servidor.
- **La unidad se guarda calificada con su módulo** (`dwes-UD03`, no `UD03`).
  Es el mismo formato que se acepta como parámetro, de extremo a extremo, y es
  lo que impide que la UD03 de un módulo se confunda con la de otro: el índice
  no puede mezclar material de cursos distintos ni siquiera por una consulta mal
  formada. Si el agente manda una unidad ambigua sin módulo (`UD03`, que existe
  en los tres módulos), el servidor devuelve un error que le pide el calificador
  en lugar de adivinar.
- **`search` no recomienda**: dice dónde está escrito. Qué proyectos se
  recomiendan lo decide el profesor en el README de cada unidad.

---

## 4. Niveles de datos: D1 (verdad) + KV (caché) con cache-aside

Dos niveles, con un papel distinto cada uno:

- **Nivel 1 — D1 (SQLite + FTS5): la verdad.** Índice de búsqueda, árboles con
  SHA, metadatos y novedades. Es lo único que manda.
- **Nivel 2 — KV: la caché.** Lo que se lee muchas veces y cambia poco: ficheros
  originales, README ya parseado, árboles listos, la lista de fuentes.
  **Nunca es fuente de verdad.**

**Patrón elegido: *cache-aside* (lazy loading).** Quien lee consulta primero la
caché; si falla, baja a D1 (o a `raw`), **rellena la caché y devuelve**. Quien
escribe escribe en la verdad y tira la caché afectada — la caché **nunca se
actualiza por delante**, se reconstruye. Es el patrón correcto aquí porque
**leemos mucho y escribimos poquísimo**.

### 4.1 Nivel 1 — D1: el esquema

```sql
-- Metadatos del reindexado (marca de tiempo, cursor rotatorio)
CREATE TABLE meta (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);

-- Árboles con huella: el motor del reindexado incremental
CREATE TABLE trees (
  repo TEXT NOT NULL, path TEXT NOT NULL, sha TEXT NOT NULL,
  kind TEXT NOT NULL, actualizado TEXT NOT NULL,
  PRIMARY KEY (repo, path)
);

-- Contenido indexable (los trozos). `id` explícito porque FTS5 con tabla
-- externa necesita un rowid estable al que apuntar.
CREATE TABLE docs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  repo TEXT NOT NULL, path TEXT NOT NULL, unidad TEXT, tipo TEXT NOT NULL,
  titulo TEXT, seq INTEGER NOT NULL, texto TEXT NOT NULL,
  UNIQUE (repo, path, seq)
);

-- Búsqueda en texto completo (tabla externa: FTS5 solo guarda los postings
-- y el texto sigue viviendo en docs, sin duplicarlo)
CREATE VIRTUAL TABLE docs_fts USING fts5(
  texto, titulo, content='docs', content_rowid='id'
);

-- Novedades para list_updates
CREATE TABLE updates (
  repo TEXT NOT NULL, path TEXT NOT NULL, accion TEXT NOT NULL, cuando TEXT NOT NULL
);
CREATE INDEX idx_updates_cuando ON updates(cuando);
CREATE INDEX idx_docs_unidad ON docs(unidad, tipo);
```

**Por qué así:** `trees` hace barato el diff por SHA; `docs_fts` con `content=`
no duplica el texto y da `bm25()`, `snippet()` y `highlight()` de serie;
`unidad` y `tipo` son columnas para que `search(unit=…)` filtre **antes** de
ordenar (la regla de seguridad se cumple en SQL, no en la buena voluntad del
agente).

### 4.2 Nivel 2 — KV: las claves de caché

La clave del diseño está en **elegir la clave**, porque de eso depende la
invalidación:

| Clave KV | Qué guarda | TTL | ¿Quién la invalida? |
| --- | --- | --- | --- |
| `info:<repo>#<path>` | metadatos del fichero (sha, url de citación) | corto | caduca sola; al cambiar el fichero cambia el sha |
| `raw:<repo>#<path>#<sha>` | texto original de un fichero | largo | **nadie**: la clave lleva el SHA → si cambia el fichero, cambia la clave y la vieja caduca sola |
| `unit:<source_id>` | README ya parseado (contenidos, proyectos, RA) | corto | se relee cuando cambia la huella del README |
| `tree:<source_id>` | árbol listo para `list_documents` | corto | idem, si cambió el árbol |
| `sources:all` | lista de fuentes autodescubiertas | corto | caduca sola: una unidad publicada o borrada tarda como mucho ese rato en reflejarse |
| `reindex:auto` | freno del auto-reindexado (§7.1) | corto | caduca sola: es una ventana, no un estado |
| ~~`search:<consulta>`~~ | **no se cachea** | — | ver cuota más abajo |

**Truco content-addressed (`raw:…#<sha>`):** al llevar la huella del contenido
dentro de la propia clave, **la invalidación se auto-resuelve** — no hay código
que se olvide de tirar nada, que es donde nacen los bugs de caché.

**Por qué no se cachean búsquedas:** una clave por consulta es un **espacio de
claves ilimitado** (cada alumno con una consulta distinta, una escritura) y nos
comería la cuota de escrituras de KV. Las otras claves están **acotadas al
corpus** (una por fichero, una por unidad, una por fuente): como mucho se
reescriben una vez por reindexado.

> **Regla de oro: en KV solo se cachea lo que está acotado.**

### 4.3 Flujos

**Lectura (cache-aside):**

```mermaid
sequenceDiagram
    participant S as Servicio (capa 3)
    participant KV as KV (nivel 2)
    participant D1 as D1 (nivel 1)
    participant R as raw.githubusercontent
    S->>KV: get("raw:repo#path#sha")
    alt golpe
        KV-->>S: texto
    else fallo
        S->>R: descarga original
        R-->>S: texto
        S->>KV: put(clave, texto, TTL) en segundo plano
        S-->>S: devuelve
    end
    Note over S,D1: mismo flujo con D1 para árboles, README y búsqueda
```

**Escritura (reindexado) — la caché nunca manda:**

```mermaid
flowchart TD
    A["Reindexado detecta un fichero cambiado"] --> B["Escribe la verdad en D1:<br/>docs + docs_fts + trees + updates"]
    B --> C{"¿qué fichero es?"}
    C -->|"README de una fuente"| D["se relee y se rellena de nuevo:<br/>la clave vieja caduca por TTL"]
    C -->|"cualquier contenido"| E["Nada que borrar:<br/>las claves raw llevan SHA"]
    D --> F["TTL de seguridad:<br/>aunque falle algo, caduca solo"]
    E --> F
```

**Degradación (lo que lo hace robusto):**

| Si falla… | …qué pasa |
| --- | --- |
| **KV** (no responde o cuota) | se salta a D1/`raw`: funciona igual, un pelín más lento |
| **D1** | si queda caché caducada aún no expirada, se sirve esa; si no, error limpio |
| **Ambas** | error explícito al agente, **nunca datos inventados** |

### 4.4 Cuota y restricciones (las de la plataforma)

| Límite | Cómo condiciona el diseño |
| --- | --- |
| KV: escrituras y borrados limitados al día | solo se cachea lo acotado al corpus |
| KV: una escritura por clave por segundo | nunca se reescribe la misma clave en ráfaga |
| D1: lecturas y escrituras por día | holgadísimo para nuestro tráfico; el índice se escribe solo al reindexar |
| CPU por petición (plan gratuito) | el reindexado avanza **un repo por petición**, nunca todo de golpe |
| TTL como red de seguridad | si algo no se borra a mano, caduca solo: el agente no se come material viejo eternamente |

**En local no hace falta cuenta**: `wrangler dev` y los tests simulan D1 y KV
con Miniflare. El servidor ya está desplegado en Cloudflare (§10).

---

## 5. Modelo de fuentes: configuración + autodescubrimiento

Aquí hay dos piezas, y la diferencia es el corazón del diseño:

### 5.1 Lo que se configura (`fuentes.json`)

Único fichero de configuración. Solo dice **qué módulos existen, a qué curso
pertenecen y de qué año es el material**:

```json
{
  "owner": "joseluisgs",
  "year": "2026-2027",
  "slides": "slidev-presentaciones-2026-2027",
  "modules": [
    { "code": "DWES", "course": "2DAW", "repo": "DesarrolloWebEntornosServidor" },
    { "code": "PROG", "course": "1DAW", "repo": "Programacion" },
    { "code": "EDS",  "course": "1DAW", "repo": "EntornosDesarrollo" }
  ]
}
```

Se valida al arrancar (con `zod`): si hay una coma mal o falta un campo, el
Worker no arranca con un error claro en vez de fallar en silencio más adelante.

### 5.2 Lo que se descubre (nunca se escribe a mano)

De `fuentes.json` salen los **patrones de nombre**, y con ellos el servidor
busca en GitHub qué existe hoy:

- **Guía y unidades** por patrón `<repo>-##-AAAA-AAAA` (## = `00` guía,
  `01..` unidades). El año va **literal** (el vigente): si no, un repo del curso
  pasado casaría y se prometería material que no existe. **Una unidad publicada
  a mitad de curso aparece sola; una borrada, deja de existir.**
- **Transparencias**: una carpeta por módulo dentro del repo de Slidev
  (`DWES/`, `PROG/`, `EDS/`).
- **Proyectos**: se leen de la sección **«Proyecto integrador»** del README de
  cada guía y unidad — que es donde los escribe el profesor. Solo se aceptan
  repos del propio owner (la lista de `fuentes.json` manda); si el repo ya no
  existe, no se expone.

> 💡 **Nada de esto es una lista codificada**: si el profesor publica una unidad
> nueva, añade un proyecto o cambia de año, el servidor lo refleja en el
> siguiente reindexado sin tocar código.

El filtro por curso (`course`) y por tipo (`kind`) es **comodidad para el
agente**, no seguridad: la seguridad la imponen `fuentes.json` y el patrón de
nombre.

---

## 6. Las herramientas

Están **cerradas en once**: `list_sources`, `get_unit`, `get_module`,
`list_outcomes`, `get_practice`, `get_project`, `get_assessment`,
`list_documents`, `search`, `read` y `list_updates`. No hacen más: entre las
once cubren descubrir, navegar, evaluar (RA y kit de evaluación), material
directo (práctica y proyecto), buscar, leer y novedades. El criterio para
cerrar el conjunto: una herramienta nueva solo entra si **reduce una cadena
de llamadas** que el agente hacía a mano; una que no ahorre nada solo
añadiría ruido.

Todas son de **solo lectura** (`readOnlyHint`) y devuelven JSON. Si algo falla,
devuelven `ok: false` con un error explícito — nunca rellenan con lo que se
inventen.

### 6.1 `list_sources`

**Para qué**: enseñar qué material existe. Primera llamada del agente siempre.

**Entrada** (todo opcional)

```json
{ "course": "2DAW", "kind": "project" }
```

`kind` acepta `guide` | `notes` | `slides` | `project`.

**Cómo funciona**: lee la lista **descubierta** (autodescubrimiento §5,
cacheada en KV). Si un `source_id` no aparece aquí, no existe para el servidor.

**Salida** (recortada; las unidades van calificadas con su módulo)

```json
{
  "academicYear": "2026-2027",
  "sources": [
    {
      "id": "dwes-03",
      "kind": "notes",
      "course": "2DAW",
      "units": ["dwes-UD03"],
      "name": "DesarrolloWebEntornosServidor-03-2026-2027",
      "repo": "joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027",
      "url": "https://github.com/joseluisgs/DesarrolloWebEntornosServidor-03-2026-2027"
    }
  ]
}
```

---

### 6.2 `get_unit`

**Para qué**: responder de golpe *"¿qué se ha dado en esta unidad y qué
proyectos tocan?"*, leyendo el **README del profesor**, no una lista codificada.

**Entrada**

```json
{ "unit": "dwes-UD03" }
```

Acepta `dwes-UD03`, `dwes-03`, `UD03` o `03`. Si `UD03` es ambigua (existe en
varios módulos), el servidor pide el calificador en vez de adivinar.

**Cómo funciona**: localiza la fuente de apuntes de esa unidad, baja su
`README.md` y parsea secciones (contenidos, **Proyecto integrador**, vídeos,
RA con criterios). Se cachea por `source_id`.

**Salida** (recortada)

```json
{
  "ok": true,
  "unidad": {
    "unit": "dwes-UD03",
    "module": "dwes",
    "title": "Desarrollo de páginas web dinámicas en .NET",
    "readme": { "repo": "joseluisgs/…-03-2026-2027", "path": "README.md" },
    "contents": [
      { "path": "01-razor-fundamentos.md", "title": "Fundamentos de Razor" }
    ],
    "projects": [
      { "name": "Proyecto integrador web dinámica", "url": "https://github.com/joseluisgs/TiendaDawWeb-NetCore" }
    ],
    "videos": [ { "title": "Resumen", "url": "https://youtu.be/…" } ],
    "outcomes": [
      { "code": "RA2", "text": "Escribe sentencias ejecutables…",
        "criteria": [ { "letter": "a", "text": "Se han reconocido los mecanismos…" } ] }
    ]
  }
}
```

Devuelve lo parseado **sin interpretarlo**: lo que el profesor escriba en el
README es lo que sale. No propone proyectos que no aparezcan aquí.

---

### 6.3 `get_module`

**Para qué**: *"¿qué se da en el módulo entero?"* — unidades publicadas hoy,
guía y RA, para trabajos que abarcan el módulo o para saber qué existe.

**Entrada**

```json
{ "module": "dwes" }
```

**Salida** (recortada)

```json
{
  "ok": true,
  "modulo": {
    "module": "dwes",
    "course": "2DAW",
    "name": "Desarrollo Web Entorno Servidor",
    "guide": { "repo": "joseluisgs/…-00-2026-2027", "url": "https://github.com/…" },
    "units": ["dwes-UD01", "dwes-UD02", "dwes-UD03"],
    "outcomes": [ { "code": "RA1", "text": "…", "criteria": [] } ]
  }
}
```

Las unidades salen del **descubrimiento** (las que existen hoy), no de una
lista escrita en el código.

---

### 6.4 `list_outcomes`

**Para qué**: los **resultados de aprendizaje y sus criterios, tal como los
describe el profesor** — la vara de medir, literal, para que el agente evalúe
según sus criterios y no según los que se invente.

**Entrada** (una de las dos)

```json
{ "unit": "dwes-UD03" }
```

```json
{ "module": "dwes" }
```

**Salida** (recortada)

```json
{
  "ok": true,
  "scope": { "unit": "dwes-UD03" },
  "outcomes": [
    { "code": "RA6", "text": "Acceso a almacenes de datos.",
      "criteria": [ { "letter": "a", "text": "…" } ] }
  ]
}
```

Con `unit` salen los de esa unidad; con `module` solo, los de la guía entera.

---

### 6.5 `list_documents`

**Para qué**: enseñar el árbol de una fuente para que el agente **no invente
rutas** (el fallo número uno) y para que vea dónde están las carpetas de
ejemplos, soluciones y prácticas.

**Entrada**

```json
{ "source_id": "dwes-03" }
```

**Cómo funciona**: árbol desde D1 con caché KV por fuente; si la fuente aún no
se ha reindexado, lo sirve **en directo desde GitHub** (así se puede navegar una
unidad recién publicada sin esperar al siguiente ciclo). Las carpetas se derivan
de las rutas.

**Salida** (recortada)

```json
{
  "ok": true,
  "source": { "id": "dwes-03", "repo": "joseluisgs/…-03-2026-2027", "name": "…" },
  "tree": [
    { "path": "soluciones/", "type": "dir" },
    { "path": "00-comandos.md", "type": "file", "kind": "prose" },
    { "path": "soluciones/PagoContext.cs", "type": "file", "kind": "code" },
    { "path": "presentaciones/UD03-claro.pdf", "type": "file", "kind": "binary" }
  ]
}
```

`kind: "binary"` avisa al agente de que ese fichero **no se puede leer como
texto** y no debe intentarlo (`read` se lo rechazará igualmente).

---

### 6.6 `search`

**Para qué**: la herramienta *"¿cómo se hizo en clase esto?"*. Busca en
apuntes, presentaciones, documentación de proyectos y código.

**Entrada**

```json
{ "query": "validación de formularios", "unit": "dwes-UD03", "kind": "notes", "limit": 5 }
```

- `unit` acota **en el servidor** a esa unidad y módulo → el agente no puede
  traer material de otra unidad ni de otro curso aunque lo pida mal.
- `kind` acota al tipo de fuente.

**Cómo funciona**: consulta la FTS5 de D1 con los filtros aplicados en SQL;
ranking con `bm25()`, fragmentos con `snippet()`.

**Salida** (recortada) — cada resultado lleva su `source_id`, que es lo que
pide `read`:

```json
{
  "ok": true,
  "query": "validación de formularios",
  "scope": { "unit": "dwes-UD03" },
  "results": [
    {
      "source_id": "dwes-03",
      "repo": "joseluisgs/…-03-2026-2027",
      "path": "15-validaciones-seguridad.md",
      "kind": "notes",
      "title": "Validaciones, seguridad y ataques",
      "snippet": "…el navegador valida para mejorar la experiencia, pero el servidor también debe validar…",
      "url": "https://github.com/joseluisgs/…/blob/HEAD/15-validaciones-seguridad.md"
    }
  ]
}
```

**Aviso de índice vacío**: si el índice todavía no se ha construido, la
respuesta incluye un `warning` que dice literalmente que **eso no significa que
no haya material** y que `list_documents` y `read` siguen leyendo en directo.

**Ranking**: coincidencia en título > en prosa > en símbolo de código. **No
recomienda**: solo dice dónde está escrito.

---

### 6.7 `read`

**Para qué**: traer el contenido **literal** para que el agente cite los
patrones del profesor y no sus invenciones. Devuelve **siempre el original**,
sin editar.

**Entrada**

```json
{ "source_id": "dwes-03", "path": "15-validaciones-seguridad.md", "offset": 0, "limit": 200 }
```

`offset` y `limit` son **en líneas** y son la vía normal en ficheros grandes;
si el fichero se corta, la respuesta lo indica con `truncated: true` y un
`nextOffset` para continuar.

**Cómo funciona**: descarga de `raw.githubusercontent.com` (no consume el límite
de la API), **se cachea por SHA en KV** con cache-aside, recorta por líneas y
añade metadatos de citación (`url`, `sha`, `totalLines`). Rechaza rutas que
salgan del repo (`..`, absolutas) y ficheros binarios.

**Salida** (recortada)

```json
{
  "ok": true,
  "source": "dwes-03",
  "repo": "joseluisgs/…-03-2026-2027",
  "path": "15-validaciones-seguridad.md",
  "url": "https://github.com/joseluisgs/…/blob/HEAD/15-validaciones-seguridad.md",
  "sha": "…",
  "offset": 0,
  "limit": 200,
  "totalLines": 318,
  "truncated": false,
  "nextOffset": null,
  "content": "## Validaciones, seguridad y ataques\n\n…"
}
```

---

### 6.8 `list_updates`

**Para qué**: *"¿qué hay nuevo desde la última clase?"*. El profesor publica
sobre la marcha y el agente debe saberlo.

**Entrada**

```json
{ "days": 7 }
```

**Cómo funciona**: devuelve las novedades que el propio reindexado fue
registrando (alta, cambio o borrado de cada fichero) dentro de la ventana pedida.

**Salida** (recortada)

```json
{
  "ok": true,
  "since": "2026-12-20",
  "updates": [
    { "repo": "joseluisgs/…-05-2026-2027", "path": "35-resumen.md", "action": "added" },
    { "repo": "joseluisgs/…-04-2026-2027", "path": "README.md", "action": "modified" }
  ]
}
```

---

### 6.9 `get_practice`

**Para qué**: responder de golpe *"ponme la práctica 3"* o *"¿qué formato
tienen los tests de clase?"*. Antes costaba `list_documents` → `search` →
`read` solo para localizar el fichero.

**Entrada**

```json
{ "unit": "dwes-UD03", "practice": "3" }
```

`practice` es opcional: sin él, solo lista. Acepta número (`"3"` →
`03-…`), nombre completo o fragmento (`"test"`, `"funkos"`).

**Cómo funciona**: resuelve la unidad (regla C: ambigua sin módulo → error
que pide el calificador), filtra los `practicas/` de su árbol y sirve el
enunciado **literal** con su URL de cita. Si el nombre encaja con varios
ficheros, devuelve `matches` con los encajes en vez de elegir el primero
que caiga. Si la unidad no tiene prácticas publicadas, lo dice: no inventa.

**Salida** (recortada)

```json
{
  "ok": true,
  "unit": "dwes-UD03",
  "source_id": "dwes-03",
  "available": ["practicas/01-test.md", "practicas/03-practica-….md"],
  "practice": {
    "path": "practicas/03-practica-….md",
    "title": "Construcción de la tienda de Funkos",
    "url": "https://github.com/joseluisgs/…/blob/HEAD/practicas/03-practica-….md",
    "totalLines": 210,
    "truncated": false,
    "nextOffset": null,
    "content": "# Construcción de la tienda de Funkos\n\n…"
  },
  "matches": [],
  "solutions": ["soluciones/06-ProductosIdentity/"]
}
```

---

### 6.10 `get_project`

**Para qué**: *"explícame el proyecto"* o *"compara mi proyecto con el de
clase"*. Antes costaba `get_unit` → `list_documents` → `search` → `read`
para recomponer a trozos lo que aquí sale de golpe.

**Entrada**

```json
{ "project": "tiendadawweb" }
```

**Cómo funciona**: los proyectos **no se configuran**: son los descubiertos
de la sección «Proyecto integrador» de tus README (§5), con `kind:
project`. Se busca por igualdad con id/nombre/repo y, si no, por fragmento;
varios encajes → `matches`, nunca el primero que caiga. La ficha lleva el
README **parseado** (título) y su contenido literal (con `nextOffset` si
supera el límite, igual que `read`) más el esqueleto real del árbol:
carpetas de primer nivel, soluciones (`.sln`/`.slnx`), proyectos `.csproj`
y documentación.

**Salida** (recortada)

```json
{
  "ok": true,
  "available": ["tiendadawapi-netcore", "tiendadawweb-netcore"],
  "project": {
    "id": "tiendadawweb-netcore",
    "repo": "joseluisgs/TiendaDawWeb-NetCore",
    "units": ["dwes-UD03"],
    "readme": { "title": "Tienda WalaDaw", "totalLines": 96, "truncated": false, "content": "…" },
    "structure": {
      "folders": ["doc/", "TiendaDawWeb.Mvc/", "TiendaDawWeb.Shared/"],
      "solutions": ["TiendaDawWeb.slnx"],
      "projects": ["TiendaDawWeb.Mvc/TiendaDawWeb.Mvc.csproj"],
      "docs": ["README.md", "doc/architecture.md"]
    }
  },
  "matches": []
}
```

---

### 6.11 `get_assessment`

**Para qué**: *"evalúa mi proyecto contra los RA y CCEE"* o *"corrígeme
esta práctica"*. Antes costaba `list_outcomes` → `get_unit` →
`list_documents` → `search` → `read` (seis o más llamadas).

**Entrada**

```json
{ "unit": "dwes-UD03" }
```

**Cómo funciona**: junta en una llamada el **criterio** (RA y CCEE
literales del README de la unidad, sin interpretar), el **entregable**
(prácticas publicadas) y la **referencia** con la que comparar (carpetas de
soluciones, índice de apuntes y proyectos de clase).

**Límite honesto y a propósito**: el servidor no ve el código del alumno —
es sin estado y solo lee material público. Este kit trae el patrón de
clase; quien lee el código local y emite el veredicto criterio por criterio
(citando el CCEE y el fichero de referencia) es el agente, según manda la
skill de la unidad.

**Salida** (recortada)

```json
{
  "ok": true,
  "unit": { "unit": "dwes-UD03", "module": "dwes", "title": "…", "repo": "joseluisgs/…-03-…" },
  "outcomes": [
    { "code": "RA2", "text": "…", "criteria": [{ "letter": "a", "text": "…" }] }
  ],
  "deliverables": { "practices": ["practicas/01-test.md"] },
  "reference": {
    "solutions": ["soluciones/06-ProductosIdentity/"],
    "contents": [{ "path": "01-razor-fundamentos.md", "title": "…" }],
    "projects": [{ "name": "…", "url": "https://github.com/joseluisgs/…" }]
  }
}
```

---

## 7. Ciclo de vida del contenido: cuándo se actualiza, aparece y desaparece

### 7.1 Disparadores del reindexado

| Disparador | Cuándo | Qué hace |
| --- | --- | --- |
| **Cron del Worker** (horario en `wrangler.jsonc`) | cada hora | reindexado incremental de **un repo** por disparo, rotando cursor |
| **GitHub Actions** (`.github/workflows/ci.yml`) | diario + a mano + cuando cambia `fuentes.json` | bucle contra `POST /reindex` hasta dejar el índice al día; además verifica `tsc` y los tests en cada push y PR |
| **Auto en el Worker** | si el índice lleva más de **24 h** sin reindexarse cuando llega una petición | lo rehace en segundo plano con `waitUntil`, **sin bloquear la respuesta**, con freno de **5 min** para que una ráfaga de peticiones no dispare una ráfaga de pasadas |

El endpoint **`POST /reindex`** (autenticado con `Authorization: Bearer …`)
ejecuta **una pasada** por petición y devuelve el resultado con el recuento de
fuentes: es lo que el bucle de GitHub Actions usa para saber cuándo ha terminado
(`pendientes = 0` durante una ronda entera = índice al día).

Ninguno de los tres depende de que nadie se acuerde: si el cron falla, el auto
lo cubre; si hay que forzarlo, está el endpoint o el disparo manual de Actions.

**Dos precisiones importantes:**

- **El cursor rota sobre TODAS las fuentes descubiertas** — guías, unidades,
  transparencias (el repo de Slidev entero, con sus carpetas por módulo) y
  proyectos — no solo sobre los repos de unidades.
- **Un commit en un repositorio de material no dispara nada por sí mismo**
  (los disparores viven en este repo, no en los de clase). Lo que lo recoge es
  el ciclo: el cron le da un turno a cada fuente cada hora, y Actions
  garantiza la pasada completa una vez al día. Es decir, un apunte o una
  transparencia corregida aparece como máximo al día siguiente; si se quiere
  más inmediato, las opciones son subir la frecuencia de Actions o un
  `repository_dispatch` desde los repos de material (decisión del profesor).

### 7.2 Mecanismo: comparar, no reconstruir

**SHA = huella del contenido de un fichero**: GitHub la calcula a partir del
contenido, así que cambia solo si cambia el texto (da igual renombrar: si no
se toca nada, la huella no se mueve).

Para cada repo se comparan los SHA de los ficheros con los guardados. Solo se
baja lo que cambió. Un reindexado tranquilo es **una llamada a la API por repo**
más las descargas de lo cambiado; por eso aguanta el límite de CPU del plan
gratuito (y por eso se hace repo a repo, nunca todo de golpe). En régimen
normal —nadie ha tocado nada— una pasada **no escribe ni una fila**.

```mermaid
sequenceDiagram
    participant C as Cron / Actions / auto
    participant G as GitHub API
    participant R as raw.githubusercontent.com
    participant D as D1 (verdad)
    participant KV as KV (caché)
    C->>G: git/trees?recursive=1 (por cada repo)
    G-->>C: lista de ficheros con su SHA
    C->>D: SHA guardados (tabla trees)
    D-->>C: estado anterior
    C->>C: diff: nuevos, cambiados, borrados
    alt hay cambios
        C->>R: descarga solo los ficheros cambiados
        R-->>C: contenido
        C->>D: trocea y escribe docs + docs_fts + trees + updates
        C->>KV: invalida README/árbol si cambiaron
    else nada cambió
        C->>D: solo actualiza la marca de tiempo
    end
```

### 7.3 Aparición y desaparición de contenido

| Qué ocurre | Qué pasa en el índice |
| --- | --- |
| **Se publica una unidad nueva** que cumple el patrón | `list_sources` la enseña en el siguiente reindexado y su contenido se indexa entero |
| **Se añade o edita un fichero** (apunte, README, código) | solo ese fichero se reindexa (SHA cambiado) |
| **Se borra un fichero** | sus trozos se **purgan** del índice; `search` deja de encontrarlo |
| **Se borra o se hace privado un repo fuente** | la API falla o deja de cumplir el patrón → se purga todo su contenido (purga automática en cada pasada) |
| **Se mete una carpeta nueva** (`doc/`, `ejemplos/`…) | se clasifica sola por extensión y se indexa en el siguiente reindexado, sin tocar código |
| **Se cambia `year` al empezar curso** | los repos del curso anterior dejan de cumplir el patrón → se purgan solos en el primer reindexado |
| **El índice está caducado** | el Worker lo rehace en segundo plano; mientras tanto se sirve el último bueno (o se avisa de que se está construyendo si no hay ninguno) |

**TTL como red de seguridad**: tanto el índice de D1 como la caché de KV viven
con TTL; si se deja de reindexar, nada sobrevive eternamente engañando al agente
con material viejo.

---

## 8. Una consulta completa, de principio a fin

```mermaid
sequenceDiagram
    participant A as Agente (asistente de IA)
    participant W as Worker /mcp
    participant D as D1 (verdad)
    participant KV as KV (caché)
    participant R as raw.githubusercontent.com
    A->>W: tools/call list_sources({})
    W-->>A: fuentes con id, kind, units (calificadas) y url
    A->>W: tools/call get_unit({unit: "dwes-UD03"})
    W->>KV: get("unit:dwes-03")
    KV-->>W: golpe o fallo → en su caso baja a GitHub y rellena
    W-->>A: contenidos, proyectos recomendados y RA (del README del profesor)
    A->>W: tools/call search({query: "validación", unit: "dwes-UD03"})
    W->>D: FTS5 MATCH con filtros unit/tipo en SQL
    D-->>W: trozos con sus textos
    W-->>A: source_id + rutas + fragmentos + urls (ranking bm25)
    A->>W: tools/call read({source_id: "dwes-03", path})
    W->>KV: get("raw:repo#path#sha")
    alt golpe de caché
        KV-->>W: texto
    else fallo
        W->>R: descarga del original
        R-->>W: texto
        W->>KV: put(clave, texto, TTL)
    end
    W-->>A: texto + repo + path + url (para citar)
    Note over A: SOLO AHORA propón código, siguiendo lo leído
```

---

## 9. Decisiones y límites (el porqué)

| Decisión | Por qué |
| --- | --- |
| **Workers + D1 + KV, sin base de datos externa** | todo vive en el mismo proveedor que el resto del sistema; un externo (Firestore y demás) solo añadiría otra cuenta, otra latencia y otro punto de fallo, sin ninguna capacidad que hoy falte |
| **Estado cero (sin Durable Objects)** | el agente puede reintentar o hacer peticiones en paralelo sin efectos raros; todo lo persistente vive en D1 y KV |
| **Verdad en D1 (FTS5) + caché KV con cache-aside** | la búsqueda la hace el motor de SQLite (`bm25`, `snippet`); la caché solo guarda lo acotado al corpus y se auto-invalida por SHA |
| **Clasificación por extensión, no por carpeta** | funciona con las carpetas actuales y con las que se añadan mañana, sin tocar código |
| **Configuración mínima y el resto descubierto** | `fuentes.json` solo dice qué módulos hay; unidades, proyectos y material nuevo salen de GitHub. Lo que se descubre no puede quedar desactualizado |
| **Unidad calificada con su módulo (`dwes-UD03`)** | un solo formato de extremo a extremo (dato = parámetro): la UD03 de un módulo no puede mezclarse con la de otro ni siquiera por una consulta mal formada |
| **Solo lectura** | el servidor no escribe en los repos: cero riesgo de que un agente "arregle" algo |
| **Ocho herramientas y ninguna más** | el agente elige mejor con pocas bien descritas; cubren descubrir, navegar, evaluar, buscar, leer y novedades |
| **README manda sobre recomendaciones** | si cambian los proyectos recomendados, cambia el comportamiento sin tocar código |
| **Filtro `unit` en el servidor** | la regla "no proponer por encima de la unidad" se cumple aunque el agente lo pida mal |

---

## 10. Dónde está hoy

- **Servidor desplegado**: `https://mcp-daw.joseluisgs.workers.dev/mcp`
  (Cloudflare Workers; KV y D1 gestionadas desde la cuenta del profesor).
- **Código**: [github.com/joseluisgs/mcp-daw](https://github.com/joseluisgs/mcp-daw),
  con gitflow (`feature/*` → `dev` → `main`) e integración continua en GitHub
  Actions (verificación en cada push; reindexado diario y a demanda).
- **Material**: los tres módulos del Técnico Superior en Desarrollo de
  Aplicaciones Web, con sus guías, unidades, transparencias y proyectos, todo
  descubierto automáticamente desde GitHub.
- **Pendiente**: las skills por unidad (el fichero de instrucciones que obliga
  al agente a consultar el material antes de proponer código).
