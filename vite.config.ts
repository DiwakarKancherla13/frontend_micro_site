import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import type { Plugin } from "vite";

// SPA fallback: emit dist/404.html as a copy of dist/index.html so static
// hosts (which serve 404.html on unknown paths) still load the React app.
function spaFallback(): Plugin {
  return {
    name: "spa-404-fallback",
    apply: "build",
    closeBundle: {
      sequential: true,
      async handler() {
        const { readFile, writeFile } = await import("node:fs/promises");
        const { resolve } = await import("node:path");
        const indexPath = resolve(process.cwd(), "dist", "index.html");
        const fallbackPath = resolve(process.cwd(), "dist", "404.html");
        try {
          const html = await readFile(indexPath, "utf8");
          await writeFile(fallbackPath, html, "utf8");
        } catch {
          // dist/index.html may not exist for some build modes; ignore.
        }
      },
    },
  };
}

export default defineConfig({
  server: { host: "::", port: 8080 },
  plugins: [react(), tailwindcss(), tsconfigPaths(), spaFallback()],
});
