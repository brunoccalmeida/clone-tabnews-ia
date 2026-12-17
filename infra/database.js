import { Client } from "pg";

// Com DATABASE_URL (Neon, nos previews da Vercel), conecta por ela com SSL
// verificado. Sem ela, usa as credenciais POSTGRES_* do banco local, sem SSL.
function getClientConfig() {
  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);

    // O pg deixa os parâmetros da URL sobrescreverem a opção `ssl`, e trata
    // sslmode=require de forma provisória (hoje verifica o certificado, mas o
    // próprio pg avisa que isso vai mudar para não verificar). Removendo-os,
    // quem decide o SSL é o código: sempre ligado e com certificado verificado.
    for (const param of ["sslmode", "ssl", "channel_binding"]) {
      url.searchParams.delete(param);
    }

    return {
      connectionString: url.toString(),
      ssl: { rejectUnauthorized: true },
      // Equivale ao channel_binding=require das URLs do Neon, que o pg não lê
      // da URL: usa SCRAM-SHA-256-PLUS quando o servidor oferece.
      enableChannelBinding: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

// Abre uma conexão por consulta e a fecha logo em seguida. É mais lento que
// um pool, mas não deixa conexões penduradas entre os recarregamentos do
// `next dev` nem entre invocações serverless.
async function query(queryConfig) {
  const client = new Client(getClientConfig());

  await client.connect();
  try {
    return await client.query(queryConfig);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
