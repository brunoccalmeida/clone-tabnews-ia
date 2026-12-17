import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test("a home responde 200 e mostra a página em construção", async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  // Confere o <h1>, e não o HTML inteiro: o <title> do layout também contém
  // "Em Construção" e faria o teste passar mesmo com o título da página errado.
  const heading = html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];

  expect(response.status).toBe(200);
  expect(heading).toBe("Em Construção");
});

test("um endereço que não existe responde 404", async () => {
  const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

  expect(response.status).toBe(404);
});
