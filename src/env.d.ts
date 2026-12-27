// Extiende el tipo global de bindings de Cloudflare: así `env.CACHE` queda
// tipado en todo el proyecto (los types lo fusionan con su `Cloudflare.Env`).
declare namespace Cloudflare {
  interface Env {
    /** Caché de lectura (nivel 2 del diseño: cache-aside, ver arquitectura §4). */
    CACHE: KVNamespace;
  }
}
