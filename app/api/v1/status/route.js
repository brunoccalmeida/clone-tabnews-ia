import database from "@/infra/database";

export async function GET() {
  const updatedAt = new Date().toISOString();

  // Uma consulta só: abre uma única conexão, e a contagem de conexões abertas
  // inclui a própria conexão desta requisição. current_database() funciona
  // tanto com as credenciais POSTGRES_* quanto com a DATABASE_URL.
  const result = await database.query(`
    SELECT
      current_setting('server_version') AS version,
      current_setting('max_connections')::int AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections
  `);

  const { version, max_connections, opened_connections } = result.rows[0];

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        // Builds do Debian anexam o pacote à versão, como em
        // "19.0 (Debian 19.0-2.pgdg13+1)". Fica só o número.
        version: version.split(" ")[0],
        max_connections,
        opened_connections,
      },
    },
  });
}
