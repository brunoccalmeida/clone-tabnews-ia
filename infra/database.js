import { Client } from "pg";

// Abre uma conexão por consulta e a fecha logo em seguida. É mais lento que
// um pool, mas não deixa conexões penduradas entre os recarregamentos do
// `next dev` nem entre invocações serverless.
async function query(queryConfig) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();
  try {
    return await client.query(queryConfig);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
