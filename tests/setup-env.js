import { loadDevelopmentEnv } from "./load-env.js";

// Roda em cada worker de teste, para que os testes consultem o mesmo banco
// que o servidor usa.
loadDevelopmentEnv();
