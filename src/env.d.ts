// Extiende el tipo global de bindings de Cloudflare: así `env.CACHE` queda
// tipado en todo el proyecto (los types lo fusionan con su `Cloudflare.Env`).
declare namespace Cloudflare {
  interface Env {
    /** Caché de lectura (nivel 2 del diseño: cache-aside, ver arquitectura §4). */
    CACHE: KVNamespace;
    /** La verdad: índice de búsqueda D1 con FTS5 (nivel 1, arquitectura §4.1). */
    DB: D1Database;
  }
}

// Vite inlinea el fichero SQL como texto para poder aplicarlo desde los tests
// (workerd no tiene acceso al disco, así que no se puede leer el fichero ahí).
declare module "*.sql?raw" {
  const contenido: string;
  export default contenido;
}

