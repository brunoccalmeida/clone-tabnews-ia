# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia** é uma implementação do [TabNews](https://tabnews.com.br), construída com agentes de IA para o [curso.dev](https://curso.dev).

## Stack

- Next.js (App Router)
- React
- JavaScript (sem TypeScript)

## Comandos

- `npm run dev`: inicia o servidor de desenvolvimento
- `npm run build`: gera o build de produção
- `npm run start`: roda o build de produção
- `npm run lint`: roda o ESLint em todo o projeto
- `npm run format`: formata todo o projeto com o Prettier
- `npm run format:check`: confere a formatação sem alterar arquivos

## Convenções

- Idioma do projeto e das mensagens de commit: português (pt-BR)
- Todo commit passa pelo hook de pre-commit (Husky + lint-staged), que roda ESLint e Prettier nos arquivos em stage. Se ele bloquear o commit, corrija o problema em vez de usar `--no-verify`.
