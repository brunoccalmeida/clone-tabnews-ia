import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mesmo alias do jsconfig.json, para os testes importarem "@/infra/...".
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.js"],
    // Sobe o banco e o servidor de produção uma única vez para todos os
    // testes e desliga o servidor no fim (veja tests/global-setup.js).
    globalSetup: ["tests/global-setup.js"],
    setupFiles: ["tests/setup-env.js"],
  },
});
