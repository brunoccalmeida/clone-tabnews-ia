import "./globals.css";

export const metadata = {
  title: "Layla e Joey",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
