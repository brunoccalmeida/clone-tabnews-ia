// Carrega as credenciais do banco local a partir do .env.development.
//
// Não usa o loadEnvConfig do @next/env porque, com NODE_ENV=test (que o
// Vitest define), ele lê o .env.test e ignora o .env.development.
// O process.loadEnvFile do Node não sobrescreve variáveis já definidas, então
// valores passados pelo ambiente (no CI, por exemplo) têm prioridade.
export function loadDevelopmentEnv() {
  process.loadEnvFile(".env.development");
}
