import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";

// Los tests corren DENTRO del runtime de Workers (workerd vía Miniflare), no en
// Node: así se comprueba el mismo entorno donde se despliega, sin sorpresas.
export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
    }),
  ],
  test: {
    include: ["test/**/*.test.ts"],
  },
});
