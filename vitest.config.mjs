import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Sobe o servidor de produção uma única vez para todos os testes e o
    // desliga no fim (veja tests/global-setup.js).
    globalSetup: ["tests/global-setup.js"],
  },
});
