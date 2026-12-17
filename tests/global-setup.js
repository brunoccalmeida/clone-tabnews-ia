import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { loadDevelopmentEnv } from "./load-env.js";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;
const PROJECT_DIR = process.cwd();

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

function startDatabase() {
  // Sobe o Postgres do compose.yaml (ou mantém o que já está rodando) e
  // espera o healthcheck passar.
  execFileSync("docker", ["compose", "up", "--detach", "--wait"], {
    cwd: PROJECT_DIR,
    stdio: ["ignore", "ignore", "inherit"],
  });
}

export default async function setup(project) {
  // Sem esta checagem, os testes rodariam contra outro processo que já ocupe
  // a porta, e não contra o build que acabou de ser gerado.
  if (await isResponding()) {
    throw new Error(`A porta ${PORT} já está em uso. Libere-a e rode de novo.`);
  }

  startDatabase();

  // O `next start` só leria o .env.production. As credenciais do banco local
  // vêm do .env.development e são repassadas ao servidor pelo ambiente.
  loadDevelopmentEnv();

  // Chama o binário do Next direto pelo Node, sem shell intermediário: assim
  // o processo filho é o próprio servidor e kill() o encerra de fato.
  const nextBin = require.resolve("next/dist/bin/next");
  const server = spawn(
    process.execPath,
    [nextBin, "start", "--port", String(PORT)],
    {
      // O Vitest define NODE_ENV=test, que o servidor herdaria. O build foi
      // gerado para produção, então o servidor roda como produção.
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "ignore", "inherit"],
    },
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
