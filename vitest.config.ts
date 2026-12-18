import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: ["react", "react-dom"],
  },
  esbuild: { jsx: "automatic" },
  // The phone app's tests run with bun inside expo/.
  test: { exclude: ["**/node_modules/**", "**/dist/**", "expo/**"] },
});