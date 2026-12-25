import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Same "@/..." shortcut as tsconfig.json, so tests can import "@/data/models".
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
