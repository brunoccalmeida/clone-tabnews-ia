import { beforeAll, describe, expect, inject, test } from "vitest";
import database from "@/infra/database";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  let response;
  let body;
  let requestedAt;

  beforeAll(async () => {
    requestedAt = Date.now();
    response = await fetch(`${baseUrl}/api/v1/status`);
    // Só interpreta o JSON se a rota respondeu com sucesso. Num erro 500, o
    // teste de status falha mostrando o código, em vez de a suíte inteira
    // cair com um "Unexpected end of JSON input" que esconde a causa.
    body = response.ok ? await response.json() : {};
  });

  test("responde 200 em JSON", () => {
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
  });

  test("informa a data e a hora atuais em ISO 8601", () => {
    const updatedAt = new Date(body.updated_at);

    expect(body.updated_at).toBe(updatedAt.toISOString());
    // Prova que o valor é gerado a cada requisição, e não congelado no build.
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(requestedAt - 1000);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(Date.now() + 1000);
  });

  test("informa a versão e o máximo de conexões do banco", async () => {
    // Compara com o que o próprio banco responde, sem valores fixos no teste.
    const result = await database.query(
      "SELECT current_setting('server_version') AS version, current_setting('max_connections')::int AS max_connections;",
    );
    const { version, max_connections } = result.rows[0];

    expect(body.dependencies.database.version).toBe(version.split(" ")[0]);
    expect(body.dependencies.database.max_connections).toBe(max_connections);
  });

  test("teste sem expect de propósito", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });

  test("conta as conexões abertas, incluindo a da própria requisição", () => {
    const { opened_connections, max_connections } = body.dependencies.database;

    expect(Number.isInteger(opened_connections)).toBe(true);
    expect(opened_connections).toBeGreaterThanOrEqual(1);
    expect(opened_connections).toBeLessThanOrEqual(max_connections);
  });
});
