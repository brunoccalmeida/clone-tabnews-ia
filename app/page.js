import ConfettiOnLoad from "./confetti";

const TABNEWS_URL = "https://www.tabnews.com.br";

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?strategy=new&per_page=1`,
      // ISR: o total é buscado no máximo a cada 60s e a página é servida do
      // cache, sem esperar a API do TabNews em cada request.
      // O timeout evita que uma API lenta trave a regeneração da página.
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) },
    );

    if (!response.ok) {
      return null;
    }

    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const totalContents = await getTotalContents();

  return (
    <main>
      <ConfettiOnLoad />
      <h1>Em Construção</h1>
      <p>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto.
      </p>
      <p className="total">
        {totalContents === null
          ? "Não foi possível carregar o total de conteúdos agora."
          : `${totalContents.toLocaleString("pt-BR")} conteúdos publicados no TabNews`}
      </p>
      <a href={TABNEWS_URL}>Acesse o TabNews oficial</a>
    </main>
  );
}
