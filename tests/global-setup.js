import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;

const require = createRequire(import.meta.url);

async function isResponding() {
  try {
    await fetch(BASE_URL);
    return true;
  } catch {
    return false;
  }
}

async function waitForServer(server) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `O servidor encerrou antes de ficar pronto (código ${server.exitCode}). Rode "npm run build" antes?`,
      );
    }
    if (await isResponding()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`O servidor não respondeu em ${STARTUP_TIMEOUT_MS / 1000}s.`);
}

export default async function setup(project) {
  // Sem esta checagem, os testes rodariam contra outro processo que já ocupe
  // a porta, e não contra o build que acabou de ser gerado.
  if (await isResponding()) {
    throw new Error(`A porta ${PORT} já está em uso. Libere-a e rode de novo.`);
  }

  // Chama o binário do Next direto pelo Node, sem shell intermediário: assim
  // o processo filho é o próprio servidor e kill() o encerra de fato.
  const nextBin = require.resolve("next/dist/bin/next");
  const server = spawn(
    process.execPath,
    [nextBin, "start", "--port", String(PORT)],
    { stdio: ["ignore", "ignore", "inherit"] },
  );

  try {
    await waitForServer(server);
  } catch (error) {
    server.kill();
    throw error;
  }

  project.provide("baseUrl", BASE_URL);

  return async function teardown() {
    if (server.exitCode !== null) {
      return;
    }
    const exited = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await exited;
  };
}
