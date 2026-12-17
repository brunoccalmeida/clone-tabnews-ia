# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia** é uma implementação do [TabNews](https://tabnews.com.br), construída com agentes de IA para o [curso.dev](https://curso.dev).

## Stack

- Next.js (App Router)
- React
- JavaScript (sem TypeScript)
- PostgreSQL 19.0 no Docker para o banco local (`compose.yaml`, credenciais no `.env.development`)
- Vitest para os testes

## Comandos

- `npm run dev`: inicia o servidor de desenvolvimento
- `npm run build`: gera o build de produção
- `npm run start`: roda o build de produção
- `npm run lint`: roda o ESLint em todo o projeto
- `npm run format`: formata todo o projeto com o Prettier
- `npm run format:check`: confere a formatação sem alterar arquivos
- `npm test`: gera o build, sobe o banco e o servidor de produção, roda os testes e desliga o servidor no fim
- `docker compose up -d --wait`: sobe o banco local e espera ele ficar pronto
- `docker compose down`: para o banco local (os dados ficam no volume; `-v` apaga)

## Testes

- **Toda rota precisa de um teste E2E** que acessa o servidor e o banco de verdade. Nada de mocks: o teste faz requisições HTTP ao build de produção, que conversa com o Postgres do Docker.
- Os testes ficam em `tests/`, espelhando o caminho da rota (por exemplo, `/api/v1/status` → `tests/api/v1/status.test.js`).
- Quando a rota devolve dados do banco, compare com o que o próprio banco responde (via `@/infra/database`), em vez de fixar valores no teste.
- Antes de considerar um teste pronto, quebre a rota de propósito e confirme que o teste falha, com uma mensagem que aponta a causa.

## Convenções

- Idioma do projeto e das mensagens de commit: português (pt-BR)
- Todo commit passa pelo hook de pre-commit (Husky + lint-staged), que roda ESLint e Prettier nos arquivos em stage. Se ele bloquear o commit, corrija o problema em vez de usar `--no-verify`.
