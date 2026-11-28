/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // O CSS da página tem menos de 1 KB: embuti-lo no HTML elimina uma ida e
    // volta pela rede que bloqueava a primeira pintura.
    inlineCss: true,
  },
};

module.exports = nextConfig;
